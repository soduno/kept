"use client";

import type { CustomerOption } from "@kept/contracts";
import { useRouter } from "next/navigation";
import type { ChangeEvent } from "react";
import { DAY_END_HOUR, NO_ADD_ON } from "@/constants/bookings/bookings.constants";
import { BOOKINGS_HREF } from "@/constants/navigation/navigation.constants";
import { useAvailability } from "@/hooks/bookings/use-availability";
import { useBookingDayData } from "@/hooks/bookings/use-booking-day-data";
import { useBookingDetails } from "@/hooks/bookings/use-booking-details";
import { useBookingExtras } from "@/hooks/bookings/use-booking-extras";
import { useBookingQuote } from "@/hooks/bookings/use-booking-quote";
import { useBookingSlot } from "@/hooks/bookings/use-booking-slot";
import { useCreateBooking } from "@/hooks/bookings/use-create-booking";
import { useCustomerOptions } from "@/hooks/customers/use-customer-options";
import { useResourceOptions } from "@/hooks/resources/use-resource-options";
import { apiErrorMessage } from "@/lib/api/api-error-message";
import { bookingPrice } from "@/lib/bookings/booking-price";
import { type NewBookingPrefill, slotOptions } from "@/lib/bookings/new-booking-link";
import { position, TIMELINE_HOURS } from "@/lib/bookings/timeline";
import { minutesOnDay, zonedIso } from "@/lib/bookings/zoned-time";
import { formatDayHeading, formatWeekday } from "@/lib/format/date";
import { formatHour, formatTimeRange } from "@/lib/format/time";

/** The day plan labels every other hour of the timeline's day. */
const PLAN_HOURS = [...TIMELINE_HOURS, DAY_END_HOUR]
  .filter((hour) => hour % 2 === 0)
  .map(formatHour);

type SelectChange = ChangeEvent<HTMLSelectElement>;
type InputChange = ChangeEvent<HTMLInputElement>;

function customerLabel(customer: CustomerOption): string {
  return customer.email ? `${customer.name} · ${customer.email}` : customer.name;
}

export function useNewBooking(prefill: NewBookingPrefill) {
  const router = useRouter();
  const { slot, setResource, setStart, setEnd, pickSuggestion } = useBookingSlot(prefill);
  const extras = useBookingExtras();
  const { details, setCustomerText, setParticipants, setInternalNote, setSendConfirmation } =
    useBookingDetails();
  const resources = useResourceOptions().data ?? [];
  const customers = useCustomerOptions().data ?? [];
  const day = useBookingDayData(slot.date).data;
  const createBooking = useCreateBooking();

  const resource =
    resources.find((candidate) => candidate.id === slot.resourceId) ?? resources[0] ?? null;
  const customer = customers.find((option) => customerLabel(option) === details.customerText);
  const startsAt = zonedIso(slot.date, slot.start);
  const endsAt = zonedIso(slot.date, slot.end);
  const product = extras.product;
  const addonIds = extras.addOn ? [extras.addOn.id] : [];

  const availability = useAvailability(
    resource && { resourceId: resource.id, startsAt, endsAt },
  ).data;
  const quote = useBookingQuote(
    resource &&
      product && {
        productId: product.id,
        resourceId: resource.id,
        startsAt,
        endsAt,
        participants: details.participants,
        addonIds,
      },
  ).data;

  const clashes = availability?.available === false ? availability.conflicts : [];
  const price = quote && bookingPrice(quote);
  const planBookings =
    day?.resources.find((candidate) => candidate.id === resource?.id)?.bookings ?? [];

  function save() {
    if (!resource || !product || !customer) return;
    createBooking.mutate(
      {
        productId: product.id,
        resourceId: resource.id,
        customerId: customer.id,
        startsAt,
        endsAt,
        participants: details.participants,
        addonIds,
        internalNote: details.internalNote,
        sendConfirmation: details.sendConfirmation,
      },
      { onSuccess: () => router.push(BOOKINGS_HREF) },
    );
  }

  return {
    customerText: details.customerText,
    changeCustomer: (event: InputChange) => setCustomerText(event.target.value),
    customerOptions: customers.map(customerLabel),
    productOptions: extras.products.map((option) => ({ value: option.id, label: option.name })),
    productId: product?.id ?? "",
    changeProduct: (event: SelectChange) => {
      const chosen = extras.products.find((option) => option.id === event.target.value);
      extras.setProductId(event.target.value);
      if (chosen?.resourceIds[0]) setResource(chosen.resourceIds[0]);
    },
    addOnOptions: [
      ...(product?.addons ?? []).map((addOn) => ({ value: addOn.id, label: addOn.name })),
      { value: NO_ADD_ON, label: "Ingen" },
    ],
    addOnId: extras.addOn?.id ?? NO_ADD_ON,
    changeAddOn: (event: SelectChange) => extras.setAddOnId(event.target.value),
    resourceOptions: resources.map((option) => ({ value: option.id, label: option.name })),
    resourceId: resource?.id ?? "",
    changeResource: (event: SelectChange) => setResource(event.target.value),
    dateLabel: formatDayHeading(slot.date, 0),
    timeOptions: slotOptions(),
    start: slot.start,
    end: slot.end,
    changeStart: (event: SelectChange) => setStart(Number(event.target.value)),
    changeEnd: (event: SelectChange) => setEnd(Number(event.target.value)),
    participants: details.participants,
    changeParticipants: (event: InputChange) => setParticipants(Number(event.target.value)),
    internalNote: details.internalNote,
    changeNote: (event: ChangeEvent<HTMLTextAreaElement>) => setInternalNote(event.target.value),
    sendConfirmation: details.sendConfirmation,
    setSendConfirmation,
    resourceName: resource?.name ?? "",
    rangeLabel: formatTimeRange(slot),
    clashLabel: clashes
      .map((clash) => {
        const range = {
          start: minutesOnDay(clash.startsAt, slot.date),
          end: minutesOnDay(clash.endsAt, slot.date),
        };
        return `${formatTimeRange(range)} (${clash.title})`;
      })
      .join(", "),
    hasClash: clashes.length > 0,
    suggestions: (availability?.suggestions ?? []).map((suggestion) => {
      const range = {
        start: minutesOnDay(suggestion.startsAt, slot.date),
        end: minutesOnDay(suggestion.endsAt, slot.date),
      };
      return {
        resourceId: suggestion.resourceId,
        ...range,
        label: `${suggestion.resourceName} ${formatTimeRange(range)}`,
      };
    }),
    pickSuggestion,
    planHeading: `${resource?.name ?? ""} – ${formatWeekday(slot.date, 0)}`,
    planHours: PLAN_HOURS,
    planBookings: planBookings.map((booking) => ({
      id: booking.id,
      title: booking.title,
      ...position({
        start: minutesOnDay(booking.startsAt, slot.date),
        end: minutesOnDay(booking.endsAt, slot.date),
      }),
    })),
    planNewBooking: position(slot),
    priceLines: price?.lines ?? [],
    priceTotal: price?.total ?? "",
    canSave: Boolean(resource && product && customer) && clashes.length === 0,
    customerMissing: details.customerText !== "" && !customer,
    save,
    saving: createBooking.isPending,
    error: createBooking.error && apiErrorMessage(createBooking.error),
  };
}
