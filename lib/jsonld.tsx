import { site, type Competition } from "@/content/site";

const place = {
  "@type": "Place",
  name: site.event.venueFull,
  address: { "@type": "PostalAddress", streetAddress: site.contact.address, addressLocality: "Karachi", addressCountry: "PK" },
};

const organizer = { "@type": "Organization", name: "MAJU CodeCraft", email: site.email, url: site.url };

export function eventJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: site.name,
    description: site.description,
    startDate: site.event.startISO,
    endDate: site.event.endISO,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: place,
    image: [`${site.url}/opengraph-image`],
    organizer,
    url: site.url,
    subEvent: site.competitions.map((c) => ({ "@type": "Event", name: `${c.name} (${c.type})`, url: `${site.url}/${c.id}`, location: place, startDate: site.event.startISO })),
  };
}

export function competitionJsonLd(c: Competition) {
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: `${c.name} · ${site.name}`,
    description: c.summary,
    startDate: site.event.startISO,
    endDate: site.event.endISO,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: place,
    organizer,
    superEvent: { "@type": "Event", name: site.name, url: site.url },
    url: `${site.url}/${c.id}`,
    image: [`${site.url}/${c.id}/opengraph-image`],
  };
}

export function JsonLd({ data }: { data: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }} />;
}
