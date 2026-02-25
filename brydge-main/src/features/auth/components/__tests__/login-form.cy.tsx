import React from 'react';

import { LoginForm } from '../login';

describe('<LoginForm />', () => {
  const comp = <LoginForm />;
  it('renders correctly', () => {
    cy.mount(comp);
  });
});
