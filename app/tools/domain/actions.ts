'use server';

export type DomainStatus = 'available' | 'taken' | 'unknown';
export interface DomainResult {
    handle: string;
    domains: { domain: string; status: DomainStatus }[];
    error?: string;
}

/**
 * Official RDAP servers (the registries' public lookup service, listed by IANA). A registered domain answers 200;
 * one that has never been registered, or has lapsed, answers 404.
 */
const RDAP: Record<string, string> = {
    com: 'https://rdap.verisign.com/com/v1/domain/',
    in: 'https://rdap.nixiregistry.in/rdap/domain/',
    'co.in': 'https://rdap.nixiregistry.in/rdap/domain/',
};

async function lookup(domain: string, base: string): Promise<DomainStatus> {
    try {
        const res = await fetch(base + domain, {
            headers: { accept: 'application/rdap+json' },
            signal: AbortSignal.timeout(8000),
            next: { revalidate: 3600 }, // registrations rarely change within the hour
        });
        if (res.status === 404) return 'available';
        if (res.ok) return 'taken';
        return 'unknown';
    } catch {
        return 'unknown';
    }
}

/** Turns "Aarav Sharma" into "aaravsharma": letters and digits only, as domains and most social handles need. */
const toHandle = (v: unknown) => (typeof v === 'string' ? v.toLowerCase().replace(/[^a-z0-9]/g, '').slice(0, 40) : '');

/** Checks the name as .com, .in and .co.in with the registries. Nothing is stored. */
export async function checkDomains(name: string): Promise<DomainResult> {
    const handle = toHandle(name);
    if (handle.length < 2) return { handle, domains: [], error: 'Type a name with at least two letters.' };
    const domains = await Promise.all(
        Object.entries(RDAP).map(async ([tld, base]) => {
            const domain = `${handle}.${tld}`;
            return { domain, status: await lookup(domain, base) };
        }),
    );
    return { handle, domains };
}
