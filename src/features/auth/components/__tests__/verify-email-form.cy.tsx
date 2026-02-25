import React from 'react';

import { VerifyEmailForm } from '../verify-email-form';

describe('<VerifyEmailForm />', () => {
  const comp = <VerifyEmailForm />;
  it('renders correctly', () => {
    cy.mount(comp);
  });
});
