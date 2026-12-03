import { describe, it, expect } from 'vitest';
import { createConversationId, isHalSession } from '../Chat/sessionRole';

describe('sessionRole conversation ids', () => {
  it('leaves normal sessions unmarked so appsettings decide the role', () => {
    const sessionId = createConversationId('TurboLLM', false);

    expect(sessionId.includes(':')).toBe(false);
    expect(isHalSession(sessionId)).toBe(false);
  });

  it('marks HAL sessions for the selected runner', () => {
    expect(createConversationId('TurboLLM', true).endsWith(':hal9000')).toBe(true);
    expect(createConversationId('TestLLM', true).endsWith(':hal9000simple')).toBe(true);
  });

  it('reads the role from full server session ids', () => {
    expect(isHalSession('conversation:hal9000_user_TurboLLM')).toBe(true);
    expect(isHalSession('conversation:hal9000simple_user_TestLLM')).toBe(true);
    expect(isHalSession('conversation:standard_user_TurboLLM')).toBe(false);
    expect(isHalSession('conversation_user_TurboLLM')).toBe(false);
  });
});
