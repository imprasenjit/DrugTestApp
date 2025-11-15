import React from 'react';
import { Container } from '@mui/material';
import DrugTable from './components/DrugTable';

const App: React.FC = () => {
  return (
    <Container maxWidth="xl">
      <DrugTable />
    </Container>
  );
};

export default App;
