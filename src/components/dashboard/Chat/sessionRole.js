import { v4 as uuidv4 } from 'uuid';

export const halRoleForRunner = (runnerType) =>
  runnerType?.toLowerCase() === 'testllm' ? 'hal9000simple' : 'hal9000';

export const isHalSession = (sessionId) => {
  if (!sessionId) return false;
  // Full server ids look like conversation_user_runner. The role lives in the
  // conversation part before the first underscore, matching MonitorSessionRole.
  const underscore = sessionId.indexOf('_');
  const conversation = underscore < 0 ? sessionId : sessionId.substring(0, underscore);
  const separator = conversation.lastIndexOf(':');
  if (separator <= 0) return false;
  return ['hal', 'hal9000', 'halsimple', 'hal9000simple'].includes(
    conversation.slice(separator + 1).toLowerCase()
  );
};

export const createConversationId = (runnerType, halEnabled) =>
  uuidv4() + (halEnabled ? `:${halRoleForRunner(runnerType)}` : '');

export const storeConversationId = (sessionId) => {
  localStorage.setItem('sessionId', sessionId);
  localStorage.setItem('sessionTimestamp', Date.now().toString());
};
