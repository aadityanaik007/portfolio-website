import { InlineText } from "../InlineText";

const TERMS = [
  { term: "Broker", text: "A Kafka server that stores and serves messages. Production usually runs 3+ brokers." },
  { term: "Topic", text: "A named stream of messages, for example `transactions`." },
  {
    term: "Partitions",
    text: "A topic split into ordered logs so work runs in parallel. Order is guaranteed within a partition only.",
  },
  { term: "Offset", text: "A message's position number, assigned when it is written. It never changes." },
  {
    term: "Retention",
    text: "Messages stay for a set time (for example 7 days) even after being read, so they can be replayed.",
  },
  {
    term: "Replication",
    text: "Each partition is copied to other brokers; if the leader dies, a follower takes over.",
  },
];

/** A collapsible primer on the Kafka terms used on a page. Closed by default. */
export function KafkaBasics() {
  return (
    <details className="group mt-8 rounded-2xl border border-line bg-surface">
      <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-6 py-5 sm:px-8 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="type-caption block text-accent-ink">Explainer</span>
          <span className="type-heavy mt-1 block text-2xl leading-none md:text-3xl">How Kafka works here</span>
        </span>
        <span
          aria-hidden="true"
          className="grid size-10 shrink-0 place-items-center rounded-md bg-accent text-accent-contrast transition-transform duration-300 group-open:rotate-45"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M8 3v10M3 8h10" />
          </svg>
        </span>
      </summary>
      <dl className="grid gap-x-10 gap-y-5 border-t border-line px-6 py-6 sm:px-8 md:grid-cols-2">
        {TERMS.map(({ term, text }) => (
          <div key={term}>
            <dt className="type-heavy text-lg leading-none">{term}</dt>
            <dd className="mt-2 leading-relaxed text-muted">
              <InlineText text={text} />
            </dd>
          </div>
        ))}
      </dl>
    </details>
  );
}
