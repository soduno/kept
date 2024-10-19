import {
  type AttributeDefinition,
  AttributeDefinitionSchema,
  type AttributeValues,
  type ConnectableProvider,
  type CreateProductBody,
  type CreateProductCategoryBody,
  type InvoiceLineUnit,
  type InvoiceProductOption,
  type PriceUnit,
  type ProductCategory,
  type ProductDto,
  type ProductOption,
  type VatClass,
} from "@kept/contracts";
import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnprocessableEntityException,
} from "@nestjs/common";
import { STANDARD_VAT_PERCENT } from "../bookings/bookings.constants.js";
import type { ProductToCreate } from "../integrations/accounting-adapter.js";
import { isConnectable } from "../integrations/accounting-adapters.js";
import { IntegrationsService } from "../integrations/integrations.service.js";
import { parseAttributeValues } from "../resource-types/parse-attribute-values.js";
import { ResourceTypesRepository } from "../resource-types/resource-types.repository.js";
import { basePrice, storedPrices } from "./product-prices.js";
import { ProductsRepository } from "./products.repository.js";

const StoredAttributes = AttributeDefinitionSchema.array();

const LINE_UNITS: Record<PriceUnit, InvoiceLineUnit> = {
  hour: "timer",
  day: "dage",
  week: "stk.",
  two_weeks: "stk.",
  month: "stk.",
};

/** The value of the type's first text field names the product; the type's name if it has none. */
function productName(
  definitions: AttributeDefinition[],
  values: AttributeValues,
  typeName: string,
): string {
  for (const definition of definitions) {
    const value = values[definition.key];
    if (definition.kind === "text" && typeof value === "string") return value;
  }
  return typeName;
}

function vatPercent(vatClass: VatClass) {
  return vatClass === "exempt" ? 0 : STANDARD_VAT_PERCENT;
}

/** The product as an accounting item: its shortest unit's price, without VAT. */
function accountingItem(id: string, name: string, body: CreateProductBody): ProductToCreate {
  const base = basePrice(body.prices);
  const vatRatePercent = vatPercent(body.vatClass);
  return {
    id,
    name,
    unit: base ? LINE_UNITS[base.unit] : "stk.",
    unitPrice: base ? Math.round((base.price * 100) / (100 + vatRatePercent)) : 0,
  };
}

@Injectable()
export class ProductsService {
  constructor(
    private readonly productsRepository: ProductsRepository,
    private readonly resourceTypesRepository: ResourceTypesRepository,
    private readonly integrationsService: IntegrationsService,
  ) {}

  async create(organizationId: string, body: CreateProductBody): Promise<ProductDto> {
    const type = await this.resourceTypesRepository.find(organizationId, body.resourceTypeId);
    if (!type) throw new BadRequestException("resource_type_not_found");

    const definitions = StoredAttributes.parse(type.attributes);
    const attributes = parseAttributeValues(definitions, body.attributes);
    const units = Object.keys(body.prices);
    if (units.some((unit) => !type.priceUnits.some((offered) => offered === unit))) {
      throw new BadRequestException("price_unit_not_offered");
    }
    await this.checkUnique(type.id, definitions, attributes);
    await this.checkConnected(organizationId, body);

    const name = productName(definitions, attributes, type.name);
    const created = await this.productsRepository.create(organizationId, {
      resourceTypeId: type.id,
      name,
      attributes,
      prices: body.prices,
      vatClass: body.vatClass,
      stock: body.stock,
      status: body.status,
      showInOnlineBooking: body.showInOnlineBooking,
      tags: body.tags,
      accountingProviders: body.accountingProviders,
    });

    const providers = [...new Set(body.accountingProviders)].filter(isConnectable);
    if (providers.length > 0) {
      const item = accountingItem(created.id, name, body);
      setImmediate(() => void this.createInAccounting(organizationId, providers, item));
    }
    return created;
  }

  async options(organizationId: string): Promise<ProductOption[]> {
    const products = await this.productsRepository.options(organizationId);
    return products.map((product) => {
      const base = basePrice(storedPrices(product.prices));
      return {
        id: product.id,
        name: product.name,
        typeName: product.resourceType.name,
        stock: product.stock,
        price: base && { unit: base.unit, amount: base.price },
      };
    });
  }

  /** Priced products at their shortest unit. Product prices include VAT; invoice lines don't. */
  async invoiceOptions(organizationId: string): Promise<InvoiceProductOption[]> {
    const products = await this.productsRepository.invoiceOptions(organizationId);
    return products.flatMap((product) => {
      const base = basePrice(storedPrices(product.prices));
      if (!base) return [];
      const vatRatePercent = vatPercent(product.vatClass);
      return {
        id: product.id,
        name: product.name,
        unit: LINE_UNITS[base.unit],
        unitPrice: Math.round((base.price * 100) / (100 + vatRatePercent)),
        vatRatePercent,
      };
    });
  }

  categories(organizationId: string): Promise<ProductCategory[]> {
    return this.productsRepository.categories(organizationId);
  }

  createCategory(
    organizationId: string,
    body: CreateProductCategoryBody,
  ): Promise<ProductCategory> {
    return this.productsRepository.createCategory(organizationId, body.name);
  }

  /** Runs after the response: a provider that fails only shows up in the sync log. */
  private async createInAccounting(
    organizationId: string,
    providers: ConnectableProvider[],
    item: ProductToCreate,
  ) {
    for (const provider of providers) {
      const itemId = await this.integrationsService.createProduct(organizationId, provider, item);
      if (itemId) await this.productsRepository.saveAccountingId(item.id, provider, itemId);
    }
  }

  /** A field marked unique (ISBN, number plate) can't repeat a value within the type. */
  private async checkUnique(
    resourceTypeId: string,
    definitions: AttributeDefinition[],
    attributes: AttributeValues,
  ) {
    const values = definitions
      .filter((definition) => definition.unique && attributes[definition.key] != null)
      .map((definition): [string, unknown] => [definition.key, attributes[definition.key]]);
    const taken = await this.productsRepository.takenUniqueKey(resourceTypeId, values);
    if (taken) throw new ConflictException({ message: "attribute_not_unique", key: taken });
  }

  /** A product is only created in accounting systems the organization has connected. */
  private async checkConnected(organizationId: string, body: CreateProductBody) {
    const providers = [...new Set(body.accountingProviders)];
    const connected = await this.productsRepository.countConnectedProviders(
      organizationId,
      providers,
    );
    if (connected !== providers.length) {
      throw new UnprocessableEntityException("integration_not_connected");
    }
  }
}
