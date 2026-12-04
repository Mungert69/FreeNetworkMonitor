import React from 'react';
import {
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Stack,
  Typography,
} from '@mui/material';
import KeyIcon from '@mui/icons-material/Key';

const RECOMMENDED_LABEL = 'Recommended';

/**
 * Presents the daily-allowance guidance. This component owns presentation only:
 * navigation and chat state are handled by the caller.
 */
function TokenLimitDialog({
  open = false,
  signedIn = false,
  byokEnabled = true,
  onCreateAccount,
  onSetupByok,
  onUpgrade,
  onDismiss,
}) {
  const showByokPrimary = signedIn && byokEnabled;
  const showUpgradePrimary = signedIn && !byokEnabled;

  const body = signedIn
    ? 'Your free tokens refresh daily. Connect your own AI provider to use the model you prefer and get a better experience. You can also upgrade for a larger daily allowance.'
    : 'Your free tokens refresh daily. For a more capable Assistant and a better experience, create a free account and connect your own AI provider, or choose a plan with a larger allowance.';

  const primary = showByokPrimary
    ? { label: 'Set up your own model', action: onSetupByok, recommended: true }
    : showUpgradePrimary
      ? { label: 'Upgrade plan', action: onUpgrade }
      : { label: 'Create a free account', action: onCreateAccount };

  const secondary = signedIn
    ? (byokEnabled ? { label: 'Upgrade plan', action: onUpgrade } : null)
    : { label: 'View plans', action: onUpgrade };

  return (
    <Dialog
      open={open}
      onClose={onDismiss}
      maxWidth="sm"
      fullWidth
      aria-labelledby="token-limit-dialog-title"
      sx={{ zIndex: (theme) => theme.zIndex.modal + 1 }}
    >
      <DialogTitle id="token-limit-dialog-title">
        You&apos;ve used today&apos;s free Assistant tokens
      </DialogTitle>
      <DialogContent>
        <Stack direction="row" spacing={2} alignItems="flex-start">
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: 44,
              height: 44,
              flexShrink: 0,
              borderRadius: '50%',
              bgcolor: 'action.hover',
              color: 'primary.main',
            }}
          >
            <KeyIcon />
          </Box>
          <Typography variant="body1" color="text.secondary">
            {body}
          </Typography>
        </Stack>
      </DialogContent>
      <DialogActions
        sx={{
          flexDirection: 'column',
          alignItems: 'stretch',
          gap: 1,
          px: 3,
          pb: 3,
        }}
      >
        <Button
          autoFocus
          fullWidth
          variant="contained"
          onClick={primary.action}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <span>{primary.label}</span>
            {primary.recommended && (
              <Chip
                label={RECOMMENDED_LABEL}
                size="small"
                color="secondary"
                sx={{ height: 20, fontSize: '0.7rem' }}
              />
            )}
          </Stack>
        </Button>
        {secondary && (
          <Button fullWidth variant="outlined" onClick={secondary.action}>
            {secondary.label}
          </Button>
        )}
        <Button fullWidth color="inherit" onClick={onDismiss}>
          Not now
        </Button>
      </DialogActions>
    </Dialog>
  );
}

export default TokenLimitDialog;
