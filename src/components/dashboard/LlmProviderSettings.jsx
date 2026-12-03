import React, { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import {
  deleteByokConfig,
  getByokConfig,
  getByokProviders,
  saveByokConfig,
  testByokConfig,
} from './ServiceAPI';

const DEFAULT_PROVIDER = 'openai';
const DEFAULT_CONTEXT_TOKENS = 32000;
const DEFAULT_RESPONSE_TOKENS = 4000;

const REASONING_OPTIONS = [
  { value: 'auto', label: 'Auto (provider default)' },
  { value: 'none', label: 'None' },
  { value: 'low', label: 'Low' },
  { value: 'medium', label: 'Medium' },
  { value: 'high', label: 'High' },
  { value: 'xhigh', label: 'Extra high' },
  { value: 'max', label: 'Max' },
];

const notifyChat = (hasConfig) => {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(new CustomEvent('byok-config-changed', { detail: { hasConfig } }));
};

/**
 * Bring-your-own-key provider settings for signed-in users. The API key is
 * write-only from the browser's point of view: it is never read back, and the
 * form only shows whether a key is stored plus its last four characters.
 */
function LlmProviderSettings({ siteId, apiUser, onChanged }) {
  const [providers, setProviders] = useState([]);
  const [enabled, setEnabled] = useState(null);
  const [config, setConfig] = useState(null);
  const [providerId, setProviderId] = useState(DEFAULT_PROVIDER);
  const [model, setModel] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [reasoningEffort, setReasoningEffort] = useState('auto');
  const [temperature, setTemperature] = useState('');
  const [topP, setTopP] = useState('');
  const [supportsFunctionCalling, setSupportsFunctionCalling] = useState(true);
  const [useToolRoleForFunctionResponses, setUseToolRoleForFunctionResponses] = useState(true);
  const [maxContextTokens, setMaxContextTokens] = useState(DEFAULT_CONTEXT_TOKENS);
  const [maxResponseTokens, setMaxResponseTokens] = useState(DEFAULT_RESPONSE_TOKENS);
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const selectedProvider = useMemo(
    () => providers.find((provider) => provider.id === providerId),
    [providers, providerId],
  );

  const hasStoredKeyForProvider = !!config?.hasApiKey && config.provider === providerId;
  const keyRequired = !!selectedProvider?.requiresApiKey && !hasStoredKeyForProvider;
  const contextTokens = Number(maxContextTokens);
  const responseTokens = Number(maxResponseTokens);
  const limitsValid =
    Number.isFinite(contextTokens) &&
    contextTokens >= 1024 &&
    Number.isFinite(responseTokens) &&
    responseTokens >= 64 &&
    responseTokens < contextTokens;
  const temperatureValid =
    temperature === '' || (Number(temperature) >= 0 && Number(temperature) <= 2);
  const topPValid =
    topP === '' || (Number(topP) >= 0 && Number(topP) <= 1);
  const optionsValid = limitsValid && temperatureValid && topPValid;

  const userId = apiUser?.userID;

  useEffect(() => {
    if (!userId || userId === 'default') {
      // BYOK is only for signed-in users; avoid a guaranteed 401 for anonymous
      // visitors who happen to open the profile page.
      setEnabled(false);
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    setApiKey('');
    setStatus(null);
    Promise.all([getByokProviders(siteId), getByokConfig(siteId)])
      .then(([providersResult, savedConfig]) => {
        if (!active) return;
        const providerList = Array.isArray(providersResult?.data) ? providersResult.data : [];
        setProviders(providerList);
        setEnabled(!!providersResult?.success && providerList.length > 0);
        setConfig(savedConfig);
        if (savedConfig) {
          const savedProvider = providerList.find((entry) => entry.id === savedConfig.provider);
          const fallbackProvider = providerList.find((entry) => entry.id === DEFAULT_PROVIDER) || providerList[0];
          const effectiveProvider = savedProvider || fallbackProvider;
          setProviderId(effectiveProvider?.id || DEFAULT_PROVIDER);
          setModel(savedConfig.model || effectiveProvider?.defaultModel || '');
          setReasoningEffort(savedConfig.reasoningEffort || 'auto');
          setTemperature(savedConfig.temperature ?? '');
          setTopP(savedConfig.topP ?? '');
          setSupportsFunctionCalling(!!savedConfig.supportsFunctionCalling);
          setUseToolRoleForFunctionResponses(savedConfig.useToolRoleForFunctionResponses !== false);
          setMaxContextTokens(savedConfig.maxContextTokens || DEFAULT_CONTEXT_TOKENS);
          setMaxResponseTokens(savedConfig.maxResponseTokens || DEFAULT_RESPONSE_TOKENS);
        } else if (providerList.length > 0) {
          const provider = providerList.find((entry) => entry.id === DEFAULT_PROVIDER) || providerList[0];
          setProviderId(provider.id);
          setModel(provider.defaultModel || '');
          setReasoningEffort('auto');
          setTemperature('');
          setTopP('');
          setSupportsFunctionCalling(provider.supportsStructuredTools !== false);
        }
      })
      .catch(() => {
        if (active) setEnabled(false);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [siteId, userId]);

  const handleProviderChange = (event) => {
    const nextId = event.target.value;
    const provider = providers.find((entry) => entry.id === nextId);
    setProviderId(nextId);
    setModel(provider?.defaultModel || '');
    setReasoningEffort('auto');
    setTemperature('');
    setTopP('');
    setSupportsFunctionCalling(provider?.supportsStructuredTools !== false);
    setApiKey('');
    setStatus(null);
  };

  const buildRequest = () => ({
    provider: providerId,
    model: model.trim(),
    apiKey: apiKey.trim() ? apiKey.trim() : null,
    reasoningEffort,
    temperature: temperature === '' ? null : Number(temperature),
    topP: topP === '' ? null : Number(topP),
    supportsFunctionCalling,
    useToolRoleForFunctionResponses,
    maxContextTokens: contextTokens,
    maxResponseTokens: responseTokens,
  });

  const applySavedConfig = (view) => {
    if (!view) return;
    setConfig(view);
    setProviderId(view.provider || providerId);
    setModel(view.model || model);
    setReasoningEffort(view.reasoningEffort || 'auto');
    setTemperature(view.temperature ?? '');
    setTopP(view.topP ?? '');
    setSupportsFunctionCalling(!!view.supportsFunctionCalling);
    setUseToolRoleForFunctionResponses(view.useToolRoleForFunctionResponses !== false);
    setMaxContextTokens(view.maxContextTokens || DEFAULT_CONTEXT_TOKENS);
    setMaxResponseTokens(view.maxResponseTokens || DEFAULT_RESPONSE_TOKENS);
    setApiKey('');
  };

  const handleSave = async () => {
    if (!optionsValid || (keyRequired && !apiKey.trim())) return;
    setSaving(true);
    setStatus(null);
    try {
      const result = await saveByokConfig(siteId, buildRequest());
      if (result?.success) {
        applySavedConfig(result.data);
        setStatus({ severity: 'success', message: result.message || 'Provider settings saved.' });
        notifyChat(true);
        onChanged?.(true);
      } else {
        setStatus({ severity: 'error', message: result?.message || 'Unable to save provider settings.' });
      }
    } finally {
      setSaving(false);
    }
  };

  const handleTest = async () => {
    if (!optionsValid || (keyRequired && !apiKey.trim())) return;
    setTesting(true);
    setStatus(null);
    try {
      const result = await testByokConfig(siteId, buildRequest());
      setStatus({
        severity: result?.success ? 'success' : 'error',
        message: result?.message || (result?.success ? 'The provider accepted the key.' : 'The key test failed.'),
      });
    } finally {
      setTesting(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    setStatus(null);
    try {
      const result = await deleteByokConfig(siteId);
      if (result?.success) {
        setConfig(null);
        setApiKey('');
        setStatus({ severity: 'success', message: result.message || 'Provider settings removed.' });
        notifyChat(false);
        onChanged?.(false);
      } else {
        setStatus({ severity: 'error', message: result?.message || 'Unable to remove provider settings.' });
      }
    } finally {
      setDeleting(false);
    }
  };

  if (!apiUser || !apiUser.userID || apiUser.userID === 'default') return null;
  if (enabled === false) return null;
  if (loading) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, my: 2 }}>
        <CircularProgress size={18} />
        <Typography variant="body2">Loading AI provider settings…</Typography>
      </Box>
    );
  }

  return (
    <>
      <Divider sx={{ my: 3 }} />
      <Box sx={{ width: '100%' }}>
        <Typography variant="h6" component="h2" gutterBottom>
          AI Provider (Bring Your Own Key)
        </Typography>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          Use your own OpenAI-compatible provider for chat. Your key is stored encrypted and is
          never returned to the browser. You can switch to it from the chat runner selector.
        </Typography>

        {status && (
          <Alert severity={status.severity} sx={{ mb: 2 }} onClose={() => setStatus(null)}>
            {status.message}
          </Alert>
        )}

        <Grid container spacing={2}>
          <Grid item xs={12} md={4}>
            <TextField
              select
              fullWidth
              label="Provider"
              value={providerId}
              onChange={handleProviderChange}
            >
              {providers.map((provider) => (
                <MenuItem key={provider.id} value={provider.id}>
                  {provider.label}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid item xs={12} md={8}>
            <TextField
              fullWidth
              label="Model"
              value={model}
              onChange={(event) => setModel(event.target.value)}
              helperText={
                selectedProvider
                  ? `Default: ${selectedProvider.defaultModel}${
                      selectedProvider.chatCompletionsUrl
                        ? ` · Endpoint: ${selectedProvider.chatCompletionsUrl}`
                        : ''
                    }`
                  : ''
              }
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              type="password"
              autoComplete="new-password"
              label={hasStoredKeyForProvider ? 'Replace API key (leave blank to keep)' : 'API key'}
              value={apiKey}
              onChange={(event) => setApiKey(event.target.value)}
              helperText={
                hasStoredKeyForProvider
                  ? `A key is saved ending ${config.keyLast4 || '••••'}. Leave blank to keep it.`
                  : selectedProvider?.docsUrl
                    ? `Get a key at ${selectedProvider.docsUrl}`
                    : 'Your key is encrypted before it is stored.'
              }
            />
          </Grid>

          {selectedProvider?.supportsReasoningEffort !== false && (
            <Grid item xs={12} md={4}>
              <TextField
                select
                fullWidth
                label="Reasoning effort"
                value={reasoningEffort}
                onChange={(event) => setReasoningEffort(event.target.value)}
                helperText="Auto keeps the provider/model default."
              >
                {REASONING_OPTIONS.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
          )}

          {selectedProvider?.supportsTemperature !== false && (
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Temperature (optional)"
                value={temperature}
                onChange={(event) => setTemperature(event.target.value)}
                error={!temperatureValid}
                helperText="0–2. Leave blank for the provider default."
                inputProps={{ min: 0, max: 2, step: 0.1 }}
              />
            </Grid>
          )}

          {selectedProvider?.supportsTopP !== false && (
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                type="number"
                label="Top P (optional)"
                value={topP}
                onChange={(event) => setTopP(event.target.value)}
                error={!topPValid}
                helperText="0–1. Leave blank for the provider default."
                inputProps={{ min: 0, max: 1, step: 0.05 }}
              />
            </Grid>
          )}

          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              type="number"
              label="Context tokens"
              value={maxContextTokens}
              onChange={(event) => setMaxContextTokens(event.target.value)}
              error={!Number.isFinite(contextTokens) || contextTokens < 1024}
              helperText="Maximum prompt + response tokens for the model."
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              type="number"
              label="Response tokens"
              value={maxResponseTokens}
              onChange={(event) => setMaxResponseTokens(event.target.value)}
              error={!Number.isFinite(responseTokens) || responseTokens < 64 || responseTokens >= contextTokens}
              helperText="Maximum tokens the model may return per reply. Must be less than context tokens."
            />
          </Grid>

          <Grid item xs={12}>
            <Typography variant="body2" color="text.secondary">
              Function-calling mode and tool-role behaviour are controlled by the selected
              expert&apos;s appsettings.
            </Typography>
          </Grid>
        </Grid>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} sx={{ mt: 2 }}>
          <Button
            variant="contained"
            onClick={handleSave}
            disabled={saving || testing || deleting || !optionsValid || (keyRequired && !apiKey.trim())}
          >
            {saving ? 'Saving…' : 'Save provider'}
          </Button>
          <Button
            variant="outlined"
            onClick={handleTest}
            disabled={saving || testing || deleting || !optionsValid || (keyRequired && !apiKey.trim())}
          >
            {testing ? 'Testing…' : 'Test key'}
          </Button>
          {config && (
            <Button
              variant="outlined"
              color="error"
              onClick={handleDelete}
              disabled={saving || testing || deleting}
            >
              {deleting ? 'Removing…' : 'Remove provider'}
            </Button>
          )}
        </Stack>
      </Box>
    </>
  );
}

LlmProviderSettings.propTypes = {
  siteId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  apiUser: PropTypes.object,
  onChanged: PropTypes.func,
};

export default LlmProviderSettings;
