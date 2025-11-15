import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import DrugTable from './DrugTable';
import { fetchTableConfig, fetchDrugs } from '../services/api';

jest.mock('../services/api');

const mockTableConfig = {
    columns: [
        { id: 'id', label: 'Id', minWidth: 70 },
        { id: 'code', label: 'Code', minWidth: 120 },
        { id: 'name', label: 'Name', minWidth: 200 },
        { id: 'company', label: 'Company', minWidth: 200 },
        { id: 'launchDate', label: 'Launch Date', minWidth: 120 }
    ]
};

const mockDrugs = [
    {
        id: 1,
        code: '0006-0568',
        genericName: 'vorinostat',
        brandName: 'ZOLINZA',
        company: 'Merck Sharp & Dohme Corp.',
        launchDate: '2004-02-14T23:01:10Z'
    },
    {
        id: 2,
        code: '0002-1234',
        genericName: 'aspirin',
        brandName: 'ASPRO',
        company: 'Bayer Corp.',
        launchDate: '2003-05-20T10:30:00Z'
    },
    {
        id: 3,
        code: '0003-5678',
        genericName: 'ibuprofen',
        brandName: 'ADVIL',
        company: 'Pfizer Inc.',
        launchDate: '2005-08-15T14:20:00Z'
    }
];

describe('DrugTable Component', () => {
    beforeEach(() => {
        (fetchTableConfig as jest.Mock).mockResolvedValue(mockTableConfig);
        (fetchDrugs as jest.Mock).mockResolvedValue(mockDrugs);
    });

    afterEach(() => {
        jest.clearAllMocks();
    });

    test('renders loading state initially', () => {
        render(<DrugTable />);
        expect(screen.getByRole('progressbar')).toBeInTheDocument();
    });

    test('renders drug table after loading', async () => {
        render(<DrugTable />);

        await waitFor(() => {
            expect(screen.getByText('Drug Information')).toBeInTheDocument();
        });

        expect(screen.getByText('vorinostat (ZOLINZA)')).toBeInTheDocument();
        expect(screen.getByText('aspirin (ASPRO)')).toBeInTheDocument();
        expect(screen.getByText('ibuprofen (ADVIL)')).toBeInTheDocument();
    });

    test('filters drugs by company using dropdown', async () => {
        render(<DrugTable />);

        await waitFor(() => {
            expect(screen.getByText('Drug Information')).toBeInTheDocument();
        });

        const filteredDrugs = mockDrugs.filter(drug => drug.company === 'Bayer Corp.');
        (fetchDrugs as jest.Mock).mockResolvedValueOnce(filteredDrugs);

        const select = screen.getByLabelText('Filter by Company');
        fireEvent.mouseDown(select);

        const option = await screen.findByText('Bayer Corp.');
        fireEvent.click(option);

        await waitFor(() => {
            expect(fetchDrugs).toHaveBeenCalledWith('Bayer Corp.');
        });
    });

    test('filters drugs by clicking company in table', async () => {
        render(<DrugTable />);

        await waitFor(() => {
            expect(screen.getByText('Drug Information')).toBeInTheDocument();
        });

        const filteredDrugs = mockDrugs.filter(drug => drug.company === 'Pfizer Inc.');
        (fetchDrugs as jest.Mock).mockResolvedValueOnce(filteredDrugs);

        const companyCell = screen.getByText('Pfizer Inc.');
        fireEvent.click(companyCell);

        await waitFor(() => {
            expect(fetchDrugs).toHaveBeenCalledWith('Pfizer Inc.');
        });
    });

    test('displays all companies in dropdown', async () => {
        render(<DrugTable />);

        await waitFor(() => {
            expect(screen.getByText('Drug Information')).toBeInTheDocument();
        });

        const select = screen.getByLabelText('Filter by Company');
        fireEvent.mouseDown(select);

        await waitFor(() => {
            expect(screen.getByText('Bayer Corp.')).toBeInTheDocument();
            expect(screen.getByText('Merck Sharp & Dohme Corp.')).toBeInTheDocument();
            expect(screen.getByText('Pfizer Inc.')).toBeInTheDocument();
        });
    });

    test('resets filter when selecting "All Companies"', async () => {
        render(<DrugTable />);

        await waitFor(() => {
            expect(screen.getByText('Drug Information')).toBeInTheDocument();
        });

        (fetchDrugs as jest.Mock).mockResolvedValueOnce(mockDrugs);

        const select = screen.getByLabelText('Filter by Company');
        fireEvent.mouseDown(select);

        const allOption = await screen.findByText('All Companies');
        fireEvent.click(allOption);

        await waitFor(() => {
            expect(fetchDrugs).toHaveBeenCalledWith(undefined);
        });
    });
});
