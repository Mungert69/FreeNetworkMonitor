import { useEffect, useRef, useState } from 'react';
import { getLLMServerUrl } from '../ServiceAPI';
import { createConversationId, isHalSession, storeConversationId } from './sessionRole';

export const useWebSocket = ({
  siteId,
  isDashboard,
  chatState,
  audioPlayerRef,
  onHostListUpdated,
  connectEnabled = true,
}) => {
  const webSocketRef = useRef(null);
  const [reconnect, setReconnect] = useState(false);
  
  const parseAudioPayload = (rawAudioValue) => {
    const trimmed = (rawAudioValue || '').trim();
    if (!trimmed) {
      return null;
    }

    const hashIndex = trimmed.indexOf('#');
    if (hashIndex < 0) {
      console.warn('Dropping audio chunk without sequence metadata.');
      return null;
    }

    const baseUrl = trimmed.substring(0, hashIndex);
    const fragment = trimmed.substring(hashIndex + 1);

    try {
      const params = new URLSearchParams(fragment);
      const streamId = params.get('stream');
      const seqRaw = params.get('seq');
      const seq = seqRaw === null ? NaN : Number.parseInt(seqRaw, 10);

      if (baseUrl && streamId && Number.isInteger(seq) && seq >= 0) {
        return { url: baseUrl, streamId, seq };
      }
    } catch (error) {
      console.warn('Failed to parse audio metadata from URL fragment:', error);
    }

    console.warn('Dropping audio chunk with invalid sequence metadata.');
    return null;
  };

  const filterLlmOutput = (text) => {

    const replacements = {
      '<\\|from\\|> user.*\\n<\\|recipient\\|> all.*\\n<\\|content\\|>': '<User:> ',
      //'<\\|im_start\\|>user\\n': '<User:> ',
      //'<\\|start_header_id\\|>user\\n<\\|end_header_id\\|>': '<User:> ',

      '<\\|from\\|> assistant\\n<\\|recipient\\|> (?!all).*<\\|content\\|>': '<Function Call:>',
      '<Assistant:><\\|reserved_special_token_249\\|>': '<Function Call:>',
      '<Assistant:><tool_call>': '<Function Call:>',
      //'<Assistant:><\\|tool_call\\|>': '<Function Call:>',

      '<\\|from\\|> assistant\\n<\\|recipient\\|> all\\n<\\|content\\|>': '<Assistant:>',
      '<\\|start_header_id\\|>assistant<\\|end_header_id\\|>\\n\\n>>>all\\n': '<Assistant:>',
      '<\\|start_header_id\\|>assistant<\\|end_header_id\\|>\\n\\n': '<Assistant:>',
      '<start_of_turn>model\\n': '<Assistant:>',
      '<\\|im_start\\|>assistant\\n': '<Assistant:>',
      '<\\|turn>model': '<Assistant:>',
      '<\\|im_start\\|>assistant<\\|im_sep\\|>\\n': '<Assistant:>',
      '<\\|assistant\\|>\\n': '<Assistant:>',

      '<\\|from\\|> (?!user|assistant).*<\\|recipient\\|> all.*\\n<\\|content\\|>': '<Function Response:> ',

      //'<\\|start_header_id\\|>tool<\\|end_header_id\\|>': '<Function Response:> ',

      '<\\|stop\\|>': '\n',
      '<\\|eot_id\\|>': '\n',
      '<\\|eom_id\\|>': '\n',
      '<\\|im_end\\|>': '\n',
      '<turn\\|>': '\n',
      '<eos>': '\n',
      '<end_of_turn>': '\n',
      '<end_of_sentence>': '\n',
      '<\\|end\\|>': '\n'
    };

    let filteredText = text;
    Object.entries(replacements).forEach(([forbidden, alternative]) => {
      // Use a RegExp constructor for dynamic patterns, including escaping for special characters
      const regex = new RegExp(forbidden, 'gis');  // 's' flag allows '.' to match newline characters
      filteredText = filteredText.replace(regex, alternative);
    });
    return filteredText;
  };




  const processFunctionData = (functionData) => {
    // Process host function data on every page. The global assistant action
    // handler decides whether to update the dashboard or navigate to it.
    //autoClickedRef.current = false;

    let jsonData;
    try {
      jsonData = JSON.parse(functionData);
    } catch (error) {
      console.error("Failed to parse function data JSON:", error);
      return null; // Handle gracefully in case of JSON parsing error
    }

    if (!jsonData || !jsonData.name || jsonData.dataJson === undefined || jsonData.dataJson === null) {
      console.error("Malformed function data received:", jsonData);
      return null; // Handle missing fields gracefully
    }

    console.log('LLM function data received:', jsonData);

    const dataArray = Array.isArray(jsonData.dataJson)
      ? jsonData.dataJson
      : [jsonData.dataJson];

    switch (jsonData.name) {
      case "get_host_list":
        return dataArray.map((host) => {
          let newHost = { ...host };
          if (host.UserID !== "default") {
            newHost.isHostList = true;
          }
          newHost.dataSetID = 0;
          return newHost;
        });

      case "get_host_data":
        return dataArray.map((host) => {
          let newHost = { ...host };
          newHost.isHostData = true;
          return newHost;
        });

      case "add_host":
      case "edit_host":
      case "delete_host":
        console.log('LLM host update handler available:', typeof onHostListUpdated);
        if (typeof onHostListUpdated === 'function') {
          onHostListUpdated();
          console.log('LLM host update handler invoked');
        }
        return dataArray.map((host) => {
          let newHost = { ...host };
          if (host.UserID !== "default") {
            newHost.isHostList = true;
          }
          return newHost;
        });

      default:
        //console.warn("Unsupported function type received:", jsonData.name);
        return null; // Handle unsupported function types gracefully
    }
  };
  const processHistoryDisplayData = (historyDisplayData) => {
    try {
      console.log("Got history data:", historyDisplayData);
       
      const parsedData = JSON.parse(historyDisplayData);
      if (Array.isArray(parsedData)) {
        chatState.setHistories(parsedData);
      } else {
        console.error("Invalid history data format:", parsedData);
      }
    } catch (error) {
      console.error("Error parsing history display data:", error);
    }
  };

  const waitForWebSocket = async (webSocket) => {
    while (webSocket.readyState !== WebSocket.OPEN) {
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  };

  const sendMessage = async (message) => {
    await waitForWebSocket(webSocketRef.current);
    //console.log("Sending message =>" + message + "<=");
    webSocketRef.current.send(message);
  };

  const stopLLM = async () => {
    await waitForWebSocket(webSocketRef.current);
    webSocketRef.current.send('<|STOP_LLM|>');
    console.log('Message sent: <|STOP_LLM|>');
  };

  const resetSessionId = async ({ halEnabled = isHalSession(chatState.sessionId) } = {}) => {
    await waitForWebSocket(webSocketRef.current);
    webSocketRef.current.send('<|REMOVE_SESSION|>');
    console.log('Message sent: <|REMOVE_SESSION|>');

    audioPlayerRef.current?.clearQueue?.();
    chatState.openMessage.current = null;
    const newSessionId = createConversationId(chatState.llmRunnerTypeRef.current, halEnabled);
    storeConversationId(newSessionId);
    chatState.setSessionId(newSessionId);
  };

  useEffect(() => {
    if (!connectEnabled) {
      return undefined;
    }

    webSocketRef.current = new WebSocket(getLLMServerUrl(siteId));
    console.log('WebSocket connection established to ' + getLLMServerUrl(siteId));

    webSocketRef.current.onopen = () => {
      const sendStr = `${Intl.DateTimeFormat().resolvedOptions().timeZone},${chatState.llmRunnerTypeRef.current},${chatState.sessionId}`;
      webSocketRef.current.send(sendStr);
      console.log(' Sent opening message to websocket : ' + sendStr);
    };

    webSocketRef.current.onmessage = (event) => {
      let newWord = event.data;
      if (newWord.includes('<Assistant:>') ||
          newWord.includes('<Function Call:>') ||
          newWord.includes('<Function Response:>') ||
          newWord === '</functioncall>' ||
          newWord === '</functioncall-complete>')
      {
        console.log('[chat-ws] marker-frame', newWord);
      }
      
      // Handle audio data
      if (newWord.includes('</audio>')) {
        const [textPart, audioFile] = newWord.split('</audio>');
        newWord = textPart?.trim() || '';
        
        if (audioFile?.trim()) {
          const parsedAudio = parseAudioPayload(audioFile);
          if (parsedAudio && audioPlayerRef.current?.playAudioSequentially) {
            audioPlayerRef.current.playAudioSequentially(parsedAudio);
          }
        }
      }

      // Handle function data
      if (newWord.startsWith('<function-data>') && newWord.endsWith('</function-data>')) {
        const functionData = newWord.slice('<function-data>'.length, -'</function-data>'.length);
        const generatedLinkData = processFunctionData(functionData);
        
        if (generatedLinkData !== null) {
          chatState.setLinkData(generatedLinkData);
          if (chatState.arePopupsEnabled && generatedLinkData.length > 1) {
            chatState.setIsDrawerOpen(true);
          } else if (!chatState.arePopupsEnabled) {
            chatState.setIsDrawerOpen(false);
          }
        }
      }
      // Handle history display data
      else if (newWord.startsWith('<history-display-name>') && newWord.endsWith('</history-display-name>')) {
        const historyData = newWord.slice('<history-display-name>'.length, -'</history-display-name>'.length);
        processHistoryDisplayData(historyData);
      }
      // Handle various message types
      else if (newWord.startsWith('</llm-token-limit>')) {
        const payloadText = newWord.substring('</llm-token-limit>'.length);
        try {
          const payload = JSON.parse(payloadText);
          if (payload?.reason === 'daily_allowance_exhausted') {
            chatState.setChatNotices?.([]);
            chatState.setTokenLimitPrompt({
              open: true,
              reason: payload.reason,
              signedIn: payload.signedIn === true,
              byokEnabled: payload.byokEnabled !== false,
            });
            chatState.setIsProcessing(false);
            chatState.setIsLLMBusy(false);
          } else {
            chatState.setMessage({
              persist: true,
              text: 'The Assistant could not process that request. Please try again.',
              success: false
            });
          }
        } catch (error) {
          console.error('Malformed token-limit control message:', error);
          chatState.setMessage({
            persist: true,
            text: 'The Assistant could not process that request. Please try again.',
            success: false
          });
        }
      }
      else if (newWord.startsWith('</llm-error>')) {
        chatState.setMessage({
          persist: true,
          text: newWord.substring('</llm-error>'.length),
          success: false
        });
      }
      else if (newWord.startsWith('</llm-info>')) {
        chatState.setMessage({
          info: '',
          text: newWord.substring('</llm-info>'.length)
        });
      }
      else if (newWord.startsWith('</llm-warning>')) {
        chatState.setMessage({
          warning: '',
          text: newWord.substring('</llm-warning>'.length)
        });
      }
      else if (newWord.startsWith('</llm-success>')) {
        chatState.setMessage({
          success: true,
          text: newWord.substring('</llm-success>'.length)
        });
      }
      // Handle other control messages
      else if (newWord === '</llm-ready>') chatState.setIsReady(true);
      else if (newWord === '</functioncall>') chatState.setIsCallingFunction(true);
      else if (newWord === '</functioncall-complete>') chatState.setIsCallingFunction(false);
      else if (newWord === '</llm-busy>') chatState.setIsLLMBusy(true);
      else if (newWord === '</llm-listening>') chatState.setIsLLMBusy(false);
      else if (newWord === '<end-of-line>') chatState.setIsProcessing(false);
      else {
        chatState.setLlmFeedback(prevFeedback => filterLlmOutput(prevFeedback + newWord));
      }
    };

    webSocketRef.current.onclose = () => {
      console.log('WebSocket connection closed');
      setReconnect(!reconnect);
    };

    webSocketRef.current.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    // Send initial ping
    sendMessage('');
    const pingInterval = setInterval(() => {
      if (webSocketRef.current?.readyState === WebSocket.OPEN) {
        sendMessage('');
        console.log('Sent web socket Ping');
      }
    }, 5000);

    return () => {
      clearInterval(pingInterval);
      if (webSocketRef.current) {
        webSocketRef.current.onmessage = null;
        webSocketRef.current.onclose = null;
        webSocketRef.current.onerror = null;
        webSocketRef.current.close();
      }
    };
  }, [reconnect, connectEnabled]);

  return {
    stopLLM,
    resetSessionId,
    webSocketRef
  };
};
