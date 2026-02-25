describe('Navigation', () => {
  it('should navigate to the index page', () => {
    // Start from the index page
    cy.visit('/');

    // Find a link with an href attribute containing "about" and click it
    cy.get('a[href*="wallets"]').click({ multiple: true, force: true });

    // The new url should include "/wallets"
    cy.url().should('include', '/wallets');
  });
});
