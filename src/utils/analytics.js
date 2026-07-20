export function trackEvent(eventName) {
  if (typeof eventName !== "string") {
    return;
  }

  const cleanEventName = eventName.trim();

  if (!cleanEventName) {
    return;
  }

  console.log(
    `[Analytics] User interacted with React Calendar Widget: ${cleanEventName}`,
  );
}