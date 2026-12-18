import React, { useState, useRef, useEffect } from 'react';

import PersonIcon from '@mui/icons-material/Person';
import SmartToyIcon from '@mui/icons-material/SmartToy';
import HalEyeIcon from '@mui/icons-material/RadioButtonChecked';
import CodeIcon from '@mui/icons-material/Code';
import ReplyIcon from '@mui/icons-material/Reply';
import HistoryIcon from '@mui/icons-material/History';

import SaveIcon from '@mui/icons-material/Save';
import StopIcon from '@mui/icons-material/Stop';
import SendIcon from '@mui/icons-material/Send';
import CloseIcon from '@mui/icons-material/Close';
import RefreshIcon from '@mui/icons-material/Refresh';
import KeyboardArrowUpIcon from '@mui/icons-material/KeyboardArrowUp';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import VolumeOffIcon from '@mui/icons-material/VolumeOff'; // Mute icon
import VolumeUpIcon from '@mui/icons-material/VolumeUp';
import MicIcon from '@mui/icons-material/Mic';
import MicOffIcon from '@mui/icons-material/MicOff';
import SettingsVoiceIcon from '@mui/icons-material/SettingsVoice';
import FullscreenIcon from '@mui/icons-material/Fullscreen';
import FullscreenExitIcon from '@mui/icons-material/FullscreenExit';
import VisibilityIcon from '@mui/icons-material/Visibility';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import { Drawer, Paper, Popper, Badge, Tooltip, Zoom, SwipeableDrawer, Grid, Card, CardContent, TextField, Button, IconButton, Typography, CircularProgress, List, ListItem, Box, Alert, useScrollTrigger } from '@mui/material';
import Message from '../Message';
import TokenLimitDialog from './TokenLimitDialog';
import HistoryList from "./HistoryList";
import MarkdownRenderer from '../MarkdownRenderer';
import MessageLine from '../MessageLine';
import { useTheme } from '@mui/material/styles';
import styleObject from '../styleObject';
import useClasses from "../useClasses";
import './chat.css';


const ChatContent = ({
  loadWarning, llmRunnerType, isReady, isToggleDisabled, isDrawerOpen, toggleDrawer, setIsChatOpen,
  isExpanded, toggleExpand, resetSessionId, isMuted, toggleAudio, outputContainerRef, isProcessing,
  isLLMBusy, thinkingDots, isCallingFunction, callingFunctionMessage, showHelpMessage, isDashboard,
  helpMessage, histories, handleSelectSession, handleDeleteSession, currentMessage, setCurrentMessage,
  isRecording, handleStartRecording, handleStopRecording, handleVoiceButton, stopLLM, message, linkData, saveFeedback,
  toggleLlmRunnerType, halEnabled = false, toggleHal, toggleVoiceMode, llmFeedback, closeExpand, onHostLinkClick, sendMessage, sessionId, setIsHoveringMessages,
  setIsInputFocused, arePopupsEnabled, togglePopupsEnabled, isChartDialogOpen = false, scrollToBottom = () => {}, isAtBottom = true,
  setAutoScrollEnabled, voiceMode = 'push_to_talk', isContinuousActive = false,
  initialPrompt = '', autoSendInitialPrompt = false, clearInitialPrompt, clearInitialPromptAutoSend,
  tokenLimitPrompt = { open: false }, chatNotices = [], onTokenLimitDismiss = () => {}, onTokenLimitAction = () => {},
  onDismissNotice = () => {},
  isAccountDialogOpen = false,
}) => {
  // Responsive: use full width if screen is small (drawer hidden)
  const theme = useTheme();
  const isSmallScreen = window.innerWidth < 900; // or use theme.breakpoints.down('md') with useMediaQuery
  let chatZIndex = theme.zIndex.modal + 1;
  // The profile dialog and the token dialog must be visible over an expanded
  // chat, but the chat keeps its normal high layer the rest of the time.
  if (isAccountDialogOpen || tokenLimitPrompt?.open) {
    chatZIndex = Math.min(chatZIndex, theme.zIndex.modal - 1);
  }
  if (isChartDialogOpen) {
    chatZIndex = Math.min(chatZIndex, theme.zIndex.modal - 1);
  }
  if (arePopupsEnabled && isDrawerOpen) {
    chatZIndex = Math.min(chatZIndex, theme.zIndex.drawer - 1);
  }
  chatZIndex = Math.max(chatZIndex, 0);
  const chatStyles = {
    position: 'fixed',
    transition: 'all 0.5s ease-in-out',
    transformOrigin: 'right',
    zIndex: chatZIndex,
    ...(isExpanded
      ? isSmallScreen
        ? {
            top: '70px',
            left: 0,
            right: 0,
            bottom: '20px',
            width: '100%',
            height: 'calc(100% - 90px)',
            maxHeight: 'none'
          }
        : {
            top: '70px', // Adjust based on your AppBar height
            left: '64px',
            right: '20px',
            bottom: '20px',
            width: 'calc(100% - 84px)',
            height: 'calc(100% - 90px)', // Adjust based on your AppBar height
            maxHeight: 'none'
          }
      : {
        bottom: '20px',
        right: '20px',
        width: '320px',
        height: 'calc(100% - 90px)',
        maxHeight: 'none',
      }),
  };

  const classes = useClasses(styleObject(theme, null));
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const historyButtonRef = useRef(null);

  const toggleHistory = () => {
    setIsHistoryOpen((prev) => !prev);
  };

  const closeChat = () => {
    setIsChatOpen(false);
    setIsHistoryOpen(false);
  }
  const sendMessageRef = useRef(sendMessage);
  useEffect(() => {
    sendMessageRef.current = sendMessage;
  }, [sendMessage]);

  useEffect(() => {
    const handlePrompt = (e) => {
      const prompt = e.detail;
      if (!prompt) return;
      setCurrentMessage(prompt);
      // sendMessage waits for the WebSocket and the runner to be ready, so a
      // prompt sent while the assistant is still starting is not dropped.
      setTimeout(() => {
        sendMessageRef.current?.(prompt);
      }, 0);
    };

    window.addEventListener('send-chat-prompt', handlePrompt);
    return () => window.removeEventListener('send-chat-prompt', handlePrompt);
  }, [setCurrentMessage]);

  const renderLinks = () => {
    if (!linkData || linkData.length == 0) return;
    return (
      <List>
        {linkData.map((linkItem) => (
          <ListItem key={linkItem.link}>
            <Button disabled={!arePopupsEnabled} onClick={() => {
              if (!arePopupsEnabled) return;
              closeExpand();
              onHostLinkClick(linkItem);
            }} sx={{
              width: '100%', // Full width button
              justifyContent: 'flex-start',
              textTransform: 'none',
              color: theme.palette.primary.main, // Main theme color for text
              '&:hover': {
                backgroundColor: theme.palette.action.hover, // Hover background color
              }
            }}>
              {linkItem.DateStarted ? `${linkItem.Address} : ${linkItem.DateStarted}` : linkItem.Address}

            </Button>
          </ListItem>
        ))}
      </List>);
  };
  const renderContent = (content) => {
    // Split content while preserving message markers
    const messageBlocks = [];
    const markers = ['<User:>', '<Assistant:>', '<Function Call:>', '<Function Response:>'];
    let currentBlock = { type: 'text', content: '' };

    const parts = content.split(new RegExp(`(${markers.join('|')})`, 'g'));

    parts.forEach(part => {
      if (markers.includes(part)) {
        if (currentBlock.content.trim() || currentBlock.content.includes('\n')) {
          messageBlocks.push(currentBlock);
        }
        currentBlock = {
          type: part.replace(/[<>:]/g, '').replace(' ', ''),
          content: ''
        };
      } else if (part) {
        // Preserve all newlines and whitespace
        currentBlock.content += part;
      }
    });

    if (currentBlock.content.trim() || currentBlock.content.includes('\n')) {
      messageBlocks.push(currentBlock);
    }

    return messageBlocks.map((block, index) => {
      if (block.type === 'text') {
        return <MarkdownRenderer key={index} content={block.content} />;
      }

      return (
        <MessageLine
          key={index}
          line={block.content.replace(/\\`/g, '`')} // Unescape backticks
          lineType={block.type}
        />
      );
    });
  };


  // Ref for the chat input
  const chatInputRef = useRef(null);
  const hasAutoSentInitialPromptRef = useRef(false);
  const handledNonAutoPromptRef = useRef("");
  const lastAutoPromptRef = useRef("");

  useEffect(() => {
    if (!initialPrompt) {
      hasAutoSentInitialPromptRef.current = false;
      handledNonAutoPromptRef.current = "";
      lastAutoPromptRef.current = "";
      return;
    }

    if (!autoSendInitialPrompt) {
      if (handledNonAutoPromptRef.current === initialPrompt) return;
      handledNonAutoPromptRef.current = initialPrompt;
      // Put the text in the input and clear the provider queue. The user can
      // review or edit it before pressing send.
      setCurrentMessage(initialPrompt);
      chatInputRef.current?.focus();
      if (typeof clearInitialPrompt === 'function') clearInitialPrompt();
      if (typeof clearInitialPromptAutoSend === 'function') {
        clearInitialPromptAutoSend();
      }
      return;
    }

    if (lastAutoPromptRef.current !== initialPrompt) {
      lastAutoPromptRef.current = initialPrompt;
      hasAutoSentInitialPromptRef.current = false;
    }

    // Once this prompt has been sent, do not repopulate the input while the
    // provider is still clearing its queue.
    if (hasAutoSentInitialPromptRef.current) {
      return;
    }

    setCurrentMessage(initialPrompt);
    chatInputRef.current?.focus();

    // Keep the prompt queued until the socket and runner are ready. Clearing it
    // before this point loses prompts sent while the assistant is starting.
    if (!isReady) {
      return;
    }

    hasAutoSentInitialPromptRef.current = true;
    (async () => {
      try {
        await sendMessage(initialPrompt);
      } finally {
        if (typeof clearInitialPrompt === 'function') clearInitialPrompt();
        if (typeof clearInitialPromptAutoSend === 'function') {
          clearInitialPromptAutoSend();
        }
      }
    })();
  }, [
    autoSendInitialPrompt,
    initialPrompt,
    isReady,
    sendMessage,
    setCurrentMessage,
    clearInitialPrompt,
    clearInitialPromptAutoSend,
  ]);

  // Scroll to bottom handler
  const followLatest = (behavior = 'auto') => {
    if (typeof setAutoScrollEnabled === 'function') {
      setAutoScrollEnabled(true);
    }
    scrollToBottom(behavior);
  };

  const handleInputMouseEnter = () => {
    followLatest('auto');
  };

  const handleInputFocus = () => {
    setIsInputFocused(true);
    followLatest('auto');
  };

  const handleInputChange = (event) => {
    setCurrentMessage(event.target.value);
    followLatest('smooth');
  };

  const voiceModeLabel = voiceMode === 'continuous' ? 'Continuous' : 'Push To Talk';
  const voiceButtonActive = voiceMode === 'push_to_talk' ? isRecording : isContinuousActive;
  const voiceButtonTooltip = voiceMode === 'push_to_talk'
    ? (isRecording ? 'Stop Recording' : 'Start Recording')
    : (isContinuousActive ? 'Stop Continuous Mode' : 'Start Continuous Mode');
  const voiceStatus = (() => {
    if (voiceMode === 'push_to_talk') {
      if (isProcessing) {
        return {
          label: 'Busy',
          color: 'warning.main',
          hint: 'Processing your previous voice message.',
        };
      }
      if (isRecording) {
        return {
          label: 'Recording',
          color: 'error.main',
          hint: 'Recording now. Tap the mic to stop and send.',
        };
      }
      return {
        label: 'Ready',
        color: 'success.main',
        hint: 'Push to talk is ready. Tap the mic to start.',
      };
    }

    if (!isContinuousActive) {
      return {
        label: 'Off',
        color: 'text.disabled',
        hint: 'Continuous mode is off. Tap the mic to start listening.',
      };
    }

    if (isProcessing || isLLMBusy) {
      return {
        label: 'Busy',
        color: 'warning.main',
        hint: 'Waiting for current message to finish before retriggering.',
      };
    }

    if (isRecording) {
      return {
        label: 'Recording',
        color: 'error.main',
        hint: 'Voice detected. Will auto-send after a pause.',
      };
    }

    return {
      label: 'Listening',
      color: 'success.main',
      hint: 'Continuous mode is listening for speech.',
    };
  })();

  return (
    <Box sx={chatStyles}>
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flexShrink: 0, display: 'flex', flexDirection: 'column' }}>
          {loadWarning && (
            <Box sx={{ mb: 2, p: 1, bgcolor: 'warning.light', borderRadius: 1 }}>
              <Typography variant="body1" color="black">
                {loadWarning}
              </Typography>
            </Box>
          )}

          {/* Header Section */}
          <Box
            sx={{
              display: 'flex',
              flexDirection: 'column',
              gap: 1,
            }}
          >
            <Box
              sx={{
                backgroundColor: theme.palette.primary.main,
                color: theme.palette.getContrastText(theme.palette.primary.main),
                padding: theme.spacing(1),
                borderRadius: theme.shape.borderRadius / 3,
                display: 'flex',
                alignItems: 'center', // Ensure vertical alignment
                gap: 1, // Slightly more space between text and icons
                flexWrap: { xs: 'wrap', md: 'nowrap' },
              }}
            >
              <Typography
                variant="subtitle1"
                sx={{
                  fontWeight: 600,
                  flexGrow: 1,
                  minWidth: 0,
                  display: 'flex',
                  alignItems: 'center', // Vertically center text with icons
                }}
              >
                Network Monitor Assistant ({llmRunnerType})
              </Typography>
              <Box
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1, // Slightly more space between icons
                  flexWrap: 'wrap',
                  justifyContent: 'flex-end' ,
                  width: { xs: '100%', md: 'auto' },
                  minHeight: 0,
                }}
              >
                <IconButton onClick={saveFeedback} color="inherit" disabled={!isReady} size="small" sx={{ p: 0.5 }}>
                  <Badge color="secondary">
                    <Tooltip title="Save" TransitionComponent={Zoom}>
                      <SaveIcon />
                    </Tooltip>
                  </Badge>
                </IconButton>
                <IconButton onClick={toggleLlmRunnerType} color="inherit" disabled={isToggleDisabled} size="small" sx={{ p: 0.5 }}>
                  <Badge color="secondary">
                    <Tooltip title="Toggle LLM Type" TransitionComponent={Zoom}>
                      <SwapHorizIcon />
                    </Tooltip>
                  </Badge>
                </IconButton>
                <IconButton
                  onClick={togglePopupsEnabled}
                  color="inherit"
                  aria-label={arePopupsEnabled ? "Disable popups" : "Enable popups"}
                  size="small"
                  sx={{ p: 0.5 }}
                >
                  <Badge color="secondary">
                    <Tooltip
                      title={arePopupsEnabled ? "Disable popups" : "Enable popups"}
                      TransitionComponent={Zoom}
                    >
                      {arePopupsEnabled ? <VisibilityIcon /> : <VisibilityOffIcon />}
                    </Tooltip>
                  </Badge>
                </IconButton>
                {arePopupsEnabled && !isDrawerOpen ? (
                  <IconButton
                    onClick={toggleDrawer(true)}
                    color="inherit"
                    disabled={!isReady}
                    size="small"
                    sx={{ p: 0.5 }}
                  >
                    <Badge color="secondary">
                      <Tooltip title="Open Links" TransitionComponent={Zoom}>
                        <KeyboardArrowUpIcon />
                      </Tooltip>
                    </Badge>
                  </IconButton>
                ) : null}
                <IconButton onClick={toggleExpand} color="inherit" size="small" sx={{ p: 0.5 }}>
                  <Badge color="secondary">
                    <Tooltip title={isExpanded ? "Contract" : "Expand"} TransitionComponent={Zoom}>
                      {isExpanded ? <FullscreenExitIcon /> : <FullscreenIcon />}
                    </Tooltip>
                  </Badge>
                </IconButton>
                <Tooltip
                  title={
                    <Box>
                      <Typography variant="subtitle2">HAL 9000 mode: {halEnabled ? 'On' : 'Off'}</Typography>
                      <Typography variant="body2">Switches the assistant’s personality and voice. Starts a new chat.</Typography>
                      <Typography variant="body2" sx={{ fontWeight: 'bold', mt: 0.5 }}>Use with caution.</Typography>
                    </Box>
                  }
                  TransitionComponent={Zoom}
                  arrow
                >
                  <span>
                    <IconButton
                      onClick={toggleHal}
                      disabled={!isReady || isToggleDisabled}
                      aria-label={halEnabled ? 'Disable HAL mode' : 'Enable HAL mode'}
                      aria-pressed={halEnabled}
                      color="inherit"
                      size="small"
                      sx={{
                        p: 0.5,
                        color: halEnabled ? '#e0190b' : 'inherit',
                      }}
                    >
                      <HalEyeIcon sx={{ filter: halEnabled ? 'drop-shadow(0 0 3px rgba(255,55,10,0.85)) drop-shadow(0 0 6px rgba(180,0,0,0.55))' : 'none' }} />
                    </IconButton>
                  </span>
                </Tooltip>
                <IconButton
                  onClick={() => resetSessionId()}
                  color="inherit"
                  size="small"
                  sx={{
                    p: 0.5,
                    '&:hover': {
                      backgroundColor: 'rgba(255,255,255,0.12)',
                    }
                  }}
                >
                  <Badge color="warning">
                    <Tooltip title="Start New Chat" TransitionComponent={Zoom}>
                      <RefreshIcon />
                    </Tooltip>
                  </Badge>
                </IconButton>
                <IconButton
                  onClick={toggleAudio}
                  color="inherit"
                  aria-label={isMuted ? "Unmute Audio" : "Mute Audio"}
                  size="small"
                  sx={{ p: 0.5 }}
                >
                  <Badge color="secondary">
                    <Tooltip title={isMuted ? "Unmute Audio" : "Mute Audio"} TransitionComponent={Zoom}>
                      {isMuted ? <VolumeOffIcon /> : <VolumeUpIcon />}
                    </Tooltip>
                  </Badge>
                </IconButton>
                <IconButton
                  ref={historyButtonRef}
                  onClick={toggleHistory}
                  color="inherit"
                  aria-label="History"
                  size="small"
                  sx={{ p: 0.5 }}
                >
                  <Badge color="secondary">
                    <Tooltip title="History" TransitionComponent={Zoom}>
                      <HistoryIcon />
                    </Tooltip>
                  </Badge>
                </IconButton>
                <IconButton
                  onClick={() => closeChat()}
                  color="inherit"
                  size="small"
                  sx={{ p: 0.5 }}
                  aria-label="Close assistant"
                >
                  <Badge color="secondary">
                    <Tooltip title="Hide Assistant" TransitionComponent={Zoom}>
                      <CloseIcon />
                    </Tooltip>
                  </Badge>
                </IconButton>
              </Box>
            </Box>
          </Box>
        </CardContent>

        {/* Chat Content */}
        <CardContent
          ref={outputContainerRef}
          sx={{ flexGrow: 1, overflow: 'auto', minHeight: 0, position: 'relative' }}
          onMouseEnter={() => setIsHoveringMessages(true)}
          onMouseLeave={() => setIsHoveringMessages(false)}
        >
          {!isReady ? (
            <Box sx={{ display: 'flex', justifyContent: 'center' }}>
              <CircularProgress />
            </Box>
          ) : (
            <Box>
              {renderContent(llmFeedback)}
            </Box>
          )}
          {Array.isArray(chatNotices) && chatNotices.map((notice) => (
            <Alert
              key={notice.id}
              severity="info"
              variant="outlined"
              onClose={() => onDismissNotice(notice.id)}
              closeText="Dismiss notice"
              sx={{ mt: 2 }}
            >
              {notice.text}
            </Alert>
          ))}
          {isProcessing && !isLLMBusy && (
            <Typography color="primary" sx={{ mt: 2, fontStyle: 'italic' }}>{`Thinking${thinkingDots}`}</Typography>
          )}
          {isCallingFunction && (
            <Typography color="secondary" sx={{ mt: 2, fontWeight: 'bold' }}>{callingFunctionMessage}</Typography>
          )}
          {(showHelpMessage && !isDashboard) && (
            <Typography sx={{ mt: 2, bgcolor: 'action.selected' }}>{helpMessage}</Typography>
          )}
          <Zoom in={!isAtBottom} mountOnEnter unmountOnExit>
            <Box
              sx={{
                position: 'absolute',
                bottom: theme.spacing(2),
                right: theme.spacing(2),
              }}
            >
              <Tooltip title="Scroll to latest" TransitionComponent={Zoom}>
                <IconButton
                  color="primary"
                  onClick={() => followLatest('smooth')}
                  aria-label="Scroll to latest message"
                  size="small"
                  sx={{
                    bgcolor: 'background.paper',
                    boxShadow: theme.shadows[3],
                    '&:hover': {
                      bgcolor: 'background.default',
                    },
                  }}
                >
                  <KeyboardArrowDownIcon />
                </IconButton>
              </Tooltip>
            </Box>
          </Zoom>
        </CardContent>

        {/* Links Drawer */}
        <SwipeableDrawer
          anchor="bottom"
          open={arePopupsEnabled && isDrawerOpen}
          onClose={toggleDrawer(false)}
          onOpen={toggleDrawer(true)}
          sx={{
            '& .MuiDrawer-paper': {
              backgroundColor: theme.palette.background.paper,
              color: theme.palette.text.primary,
              padding: theme.spacing(2),
              borderTopLeftRadius: '16px',
              borderTopRightRadius: '16px',
            }
          }}
        >
          {renderLinks()}
        </SwipeableDrawer>


        <Popper
          open={isHistoryOpen}
          anchorEl={historyButtonRef.current}
          placement="bottom-start"
          sx={{
            // Above the chat normally, but never above the token/profile dialog.
            zIndex: (isAccountDialogOpen || tokenLimitPrompt?.open)
              ? theme.zIndex.modal - 1
              : theme.zIndex.modal + 2,
            width: '300px', // Adjust width as needed
            maxHeight: '400px', // Adjust max height as needed
            overflow: 'auto',
            backgroundColor: theme.palette.background.paper,
            boxShadow: theme.shadows[3],
            borderRadius: theme.shape.borderRadius,
          }}
        >
          <Paper sx={{ p: 2 }}>
            <HistoryList histories={histories} onSelectSession={handleSelectSession} onDeleteSession={handleDeleteSession} llmType={llmRunnerType} currentSessionId={sessionId} />
          </Paper>
        </Popper>


        {/* Chat Input */}
        <CardContent sx={{ pt: 1, pb: 1 }}>
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              flexWrap: { xs: 'wrap', sm: 'nowrap' },
            }}
          >
            <TextField
              fullWidth
              size="small"
              variant="outlined"
              label="Type a message..."
              value={currentMessage}
              onFocus={handleInputFocus}
              onBlur={() => setIsInputFocused(false)}
              onChange={handleInputChange}
              onKeyPress={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  (async () => {
                    try {
                      await sendMessage();
                    } catch (error) {
                      console.error('Error while sending message:', error);
                    }
                  })();
                }
              }}
              inputProps={{ maxLength: 10000 }}
              inputRef={chatInputRef}
              onMouseEnter={handleInputMouseEnter}
              sx={{
                flexGrow: 1,
                minWidth: { xs: '100%', sm: 0 },
              }}
            />
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                flexShrink: 0,
              }}
            >
              <IconButton
                color="primary"
                onClick={async () => {
                  try {
                    await sendMessage();
                  } catch (error) {
                    console.error('Error while sending message:', error);
                  }
                }}
                disabled={isLLMBusy || !isReady}
                aria-label="send message"
              >
                <Badge color="primary">
                  <Tooltip title="Send Message" TransitionComponent={Zoom}>
                    <SendIcon />
                  </Tooltip>
                </Badge>
              </IconButton>
              <IconButton
                color="secondary"
                onClick={handleVoiceButton || (isRecording ? handleStopRecording : handleStartRecording)}
                disabled={isProcessing}
              >
                <Badge color="secondary">
                  <Tooltip title={voiceButtonTooltip}>
                    {voiceButtonActive ? <MicOffIcon /> : <MicIcon />}
                  </Tooltip>
                </Badge>
              </IconButton>
              <IconButton
                color="secondary"
                onClick={toggleVoiceMode}
                disabled={isProcessing}
              >
                <Badge color="secondary">
                  <Tooltip title={`Voice Mode: ${voiceModeLabel}`}>
                    <SettingsVoiceIcon />
                  </Tooltip>
                </Badge>
              </IconButton>
              <IconButton
                onClick={() => stopLLM()}
                color="warning"
                disabled={!isLLMBusy || !isReady}
                sx={{
                  '&:hover': {
                    backgroundColor: 'warning.light',
                  }
                }}
              >
                <Badge color="warning">
                  <Tooltip title="Halt Assistant" TransitionComponent={Zoom}>
                    <StopIcon />
                  </Tooltip>
                </Badge>
              </IconButton>
            </Box>
          </Box>
          <Box
            sx={{
              mt: 1,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              flexWrap: 'wrap',
              p: 0.75,
              borderRadius: 1,
              bgcolor: 'action.hover',
            }}
          >
            <Box
              sx={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: 0.75,
                px: 1,
                py: 0.35,
                borderRadius: 5,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Box
                sx={{
                  width: 8,
                  height: 8,
                  borderRadius: '50%',
                  bgcolor: voiceStatus.color,
                }}
              />
              <Typography variant="caption" sx={{ fontWeight: 700 }}>
                {voiceStatus.label}
              </Typography>
            </Box>
            <Box
              sx={{
                px: 1,
                py: 0.35,
                borderRadius: 5,
                bgcolor: 'background.paper',
                border: '1px solid',
                borderColor: 'divider',
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 700 }}>
                {voiceModeLabel}
              </Typography>
            </Box>
            <Typography variant="caption" color="text.secondary" sx={{ flex: 1, minWidth: 180 }}>
              {voiceStatus.hint}
            </Typography>
          </Box>
        </CardContent>
      </Card>
      <Message message={message} />
      <TokenLimitDialog
        open={!!tokenLimitPrompt?.open}
        signedIn={!!tokenLimitPrompt?.signedIn}
        byokEnabled={tokenLimitPrompt?.byokEnabled !== false}
        onCreateAccount={() => onTokenLimitAction('createAccount')}
        onSetupByok={() => onTokenLimitAction('setupByok')}
        onUpgrade={() => onTokenLimitAction('upgrade')}
        onDismiss={onTokenLimitDismiss}
      />
    </Box>
  );
};

export default ChatContent;
