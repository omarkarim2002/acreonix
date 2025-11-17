export function createPageUrl(pageName: string) {
    // Preserve case so it matches <Route path="/PageName"> definitions
    // Replace spaces with dashes but do not alter query strings or case
    // Examples:
    //  - "Dashboard" -> "/Dashboard"
    //  - "Property Owners" -> "/Property-Owners"
    //  - "Transactions?property_id=123" -> "/Transactions?property_id=123"
    if (!pageName) return '/';
    // If pageName already starts with '/', avoid duplicating
    const base = pageName.startsWith('/') ? pageName : `/${pageName}`;
    // Only replace spaces in the pathname part (before '?')
    const [pathPart, queryPart] = base.split('?');
    const safePath = pathPart.replace(/\s+/g, '-');
    return queryPart !== undefined ? `${safePath}?${queryPart}` : safePath;
}