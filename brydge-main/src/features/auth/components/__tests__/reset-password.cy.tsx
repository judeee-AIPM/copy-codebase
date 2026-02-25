import React from 'react';

import { ForgotPasswordForm } from '../forgot-password/forgot-password-form';

describe('<ResetPassword />', () => {
  it('renders correctly', () => {
    const comp = (
      <ForgotPasswordForm
        onNext={cy.stub().as('onNext')}
        onPrevious={cy.stub().as('onPrevious')}
        isFirstStep={false}
        isLastStep={false}
      />
    );
    cy.mount(comp);
  });
});
