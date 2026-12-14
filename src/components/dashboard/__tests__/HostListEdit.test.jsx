import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { ThemeProvider, createTheme } from '@mui/material/styles';
import { vi } from 'vitest';
import HostListEdit from '../HostListEdit';

vi.mock('../FadeWrapper', () => ({
  default: ({ children }) => <>{children}</>,
}));

vi.mock('../HelpDialog', () => ({
  default: ({ setOpen }) => (
    <div data-testid="help-dialog">
      Help Dialog
      <button type="button" onClick={() => setOpen(false)}>
        Close
      </button>
    </div>
  ),
}));

vi.mock('../Message', () => ({
  default: () => null,
}));

vi.mock('../EditHostDialog', () => ({
  default: () => null,
}));

vi.mock('../EditMonitorModelConfigDialog', () => ({
  default: () => null,
}));

const fetchEditHostData = vi.fn();
const fetchEndpointTypes = vi.fn();
const fetchEndpointTypesForLocations = vi.fn();
const saveHostData = vi.fn();
const addHostApi = vi.fn();
const delHostApi = vi.fn();
const createMonitorModelConfig = vi.fn();
const updateMonitorModelConfig = vi.fn();
const deleteMonitorModelConfig = vi.fn();

vi.mock('../ServiceAPI', () => ({
  fetchEditHostData: (...args) => fetchEditHostData(...args),
  fetchEndpointTypes: (...args) => fetchEndpointTypes(...args),
  fetchEndpointTypesForLocations: (...args) => fetchEndpointTypesForLocations(...args),
  saveHostData: (...args) => saveHostData(...args),
  addHostApi: (...args) => addHostApi(...args),
  delHostApi: (...args) => delHostApi(...args),
  createMonitorModelConfig: (...args) => createMonitorModelConfig(...args),
  updateMonitorModelConfig: (...args) => updateMonitorModelConfig(...args),
  deleteMonitorModelConfig: (...args) => deleteMonitorModelConfig(...args),
}));

vi.mock('@fusionauth/react-sdk', () => ({
  useFusionAuth: () => ({ userInfo: { email: 'user@example.com' } }),
}));

const theme = createTheme();

const baseHostRows = [
  {
    id: 101,
    address: 'example.com',
    endPointType: 'HTTP',
    timeout: '1000',
    skipCycles: 2,
    port: '80',
    enabled: true,
    appID: 'A1',
  },
];

const endpointTypes = [
  {
    internalType: 'HTTP',
    name: 'HTTP',
    icon: 'HttpIcon',
  },
];

const TEST_TIMEOUT_MS = 20000;

describe('HostListEdit', () => {
  const renderComponent = (props = {}) =>
    render(
      <ThemeProvider theme={theme}>
        <HostListEdit
          siteId={1}
          processorList={[{ appID: 'A1', location: 'New York' }]}
          defaultSearchValue=""
          {...props}
        />
      </ThemeProvider>,
    );

  beforeEach(() => {
    vi.clearAllMocks();
    fetchEditHostData.mockResolvedValue(baseHostRows);
    fetchEndpointTypes.mockResolvedValue(endpointTypes);
    fetchEndpointTypesForLocations.mockResolvedValue({ 'New York': endpointTypes });
    saveHostData.mockResolvedValue({ success: true, text: 'Saved' });
    addHostApi.mockResolvedValue({ success: true, text: 'Added' });
    delHostApi.mockResolvedValue({ success: true, text: 'Deleted' });
    createMonitorModelConfig.mockResolvedValue({ success: true, message: 'Created', data: { ID: 123 } });
    updateMonitorModelConfig.mockResolvedValue({ success: true, message: 'Updated', data: { ID: 101 } });
    deleteMonitorModelConfig.mockResolvedValue({ success: true, message: 'Deleted' });
  });

  it('triggers help dialog when help button is pressed', async () => {
    renderComponent();

    expect(await screen.findByText('example.com')).toBeInTheDocument();

    const helpButton = await screen.findByRole('button', { name: /open help dialog/i });
    fireEvent.click(helpButton);

    expect(screen.getByTestId('help-dialog')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /close/i }));

    await waitFor(() => {
      expect(screen.queryByTestId('help-dialog')).not.toBeInTheDocument();
    });
  }, TEST_TIMEOUT_MS);

});
