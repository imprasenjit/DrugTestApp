import React, { useState, useEffect } from 'react';
import {
    Paper,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Box,
    Typography,
    CircularProgress,
    SelectChangeEvent,
    TablePagination
} from '@mui/material';
import { Drug, TableConfig } from '../types';
import { fetchTableConfig, fetchDrugs } from '../services/api';
import { formatDate, formatDrugName, getUniqueCompanies } from '../utils/helpers';

const DrugTable: React.FC = () => {
    const [config, setConfig] = useState<TableConfig | null>(null);
    const [drugs, setDrugs] = useState<Drug[]>([]);
    const [allDrugs, setAllDrugs] = useState<Drug[]>([]);
    const [selectedCompany, setSelectedCompany] = useState<string>('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [page, setPage] = useState(0);
    const [rowsPerPage, setRowsPerPage] = useState(100);
    const [totalCount, setTotalCount] = useState(0);

    useEffect(() => {
        const loadData = async () => {
            try {
                setLoading(true);
                const [configData, drugsData, allDrugsData] = await Promise.all([
                    fetchTableConfig(),
                    fetchDrugs(selectedCompany || undefined, page + 1, rowsPerPage),
                    fetchDrugs(undefined, 1, 10000)
                ]);
                setConfig(configData);
                setDrugs(drugsData.data);
                setTotalCount(drugsData.total);
                setAllDrugs(allDrugsData.data);
                setError(null);
            } catch (err) {
                setError(err instanceof Error ? err.message : 'An error occurred');
            } finally {
                setLoading(false);
            }
        };

        loadData();
    }, [page, rowsPerPage, selectedCompany]);

    const handleCompanyChange = async (event: SelectChangeEvent) => {
        const company = event.target.value;
        setSelectedCompany(company);
        setPage(0);

        try {
            const result = await fetchDrugs(company || undefined, 1, rowsPerPage);
            setDrugs(result.data);
            setTotalCount(result.total);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        }
    };

    const handleCompanyClick = async (company: string) => {
        setSelectedCompany(company);
        setPage(0);

        try {
            const result = await fetchDrugs(company, 1, rowsPerPage);
            setDrugs(result.data);
            setTotalCount(result.total);
        } catch (err) {
            setError(err instanceof Error ? err.message : 'An error occurred');
        }
    };

    const handleChangePage = (event: unknown, newPage: number) => {
        setPage(newPage);
    };

    const handleChangeRowsPerPage = (event: React.ChangeEvent<HTMLInputElement>) => {
        setRowsPerPage(parseInt(event.target.value, 10));
        setPage(0);
    };

    if (loading) {
        return (
            <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
                <CircularProgress />
            </Box>
        );
    }

    if (error) {
        return (
            <Box p={3}>
                <Typography color="error">Error: {error}</Typography>
            </Box>
        );
    }

    if (!config) {
        return null;
    }

    const companies = getUniqueCompanies(allDrugs);

    return (
        <Box p={3}>
            <Typography variant="h4" gutterBottom>
                Drug Information
            </Typography>

            <Box mb={3}>
                <FormControl fullWidth variant="outlined">
                    <InputLabel id="company-filter-label">Filter by Company</InputLabel>
                    <Select
                        labelId="company-filter-label"
                        id="company-filter"
                        value={selectedCompany}
                        onChange={handleCompanyChange}
                        label="Filter by Company"
                    >
                        <MenuItem value="">
                            <em>All Companies</em>
                        </MenuItem>
                        {companies.map((company) => (
                            <MenuItem key={company} value={company}>
                                {company}
                            </MenuItem>
                        ))}
                    </Select>
                </FormControl>
            </Box>

            <Paper sx={{ width: '100%', overflow: 'hidden' }}>
                <TableContainer sx={{ maxHeight: 600 }}>
                    <Table stickyHeader aria-label="drug table">
                        <TableHead>
                            <TableRow>
                                {config.columns.map((column) => (
                                    <TableCell
                                        key={column.id}
                                        style={{ minWidth: column.minWidth }}
                                    >
                                        {column.label}
                                    </TableCell>
                                ))}
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {drugs.map((drug) => (
                                <TableRow hover key={drug.id}>
                                    <TableCell>{drug.id}</TableCell>
                                    <TableCell>{drug.code}</TableCell>
                                    <TableCell>
                                        {formatDrugName(drug.genericName, drug.brandName)}
                                    </TableCell>
                                    <TableCell
                                        style={{ cursor: 'pointer', color: '#1976d2' }}
                                        onClick={() => handleCompanyClick(drug.company)}
                                    >
                                        {drug.company}
                                    </TableCell>
                                    <TableCell>{formatDate(drug.launchDate)}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
                <TablePagination
                    rowsPerPageOptions={[25, 50, 100, 200]}
                    component="div"
                    count={totalCount}
                    rowsPerPage={rowsPerPage}
                    page={page}
                    onPageChange={handleChangePage}
                    onRowsPerPageChange={handleChangeRowsPerPage}
                />
            </Paper>
        </Box>
    );
};

export default DrugTable;
