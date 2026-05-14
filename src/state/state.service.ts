import { Injectable } from '@nestjs/common';

export type Turn = { role: 'user' | 'assistant'; content: string };

export interface ConversationState {
  history: Turn[];
  lastIntent?: string;
  lastContractText?: string;
  updatedAt: number;
}

const MAX_TURNS = 20;
const SEEN_LIMIT = 100;

@Injectable()
export class StateService {
  private readonly states = new Map<string, ConversationState>();
  private readonly seenIds: string[] = [];
  private readonly seenSet = new Set<string>();

  get(phone: string): ConversationState {
    let s = this.states.get(phone);
    if (!s) {
      s = { history: [], updatedAt: Date.now() };
      this.states.set(phone, s);
    }
    return s;
  }

  appendTurn(phone: string, turn: Turn): void {
    const s = this.get(phone);
    s.history.push(turn);
    if (s.history.length > MAX_TURNS) {
      s.history.splice(0, s.history.length - MAX_TURNS);
    }
    s.updatedAt = Date.now();
  }

  setIntent(phone: string, intent: string): void {
    this.get(phone).lastIntent = intent;
  }

  setContract(phone: string, text: string): void {
    this.get(phone).lastContractText = text;
  }

  isDuplicate(messageId: string): boolean {
    if (this.seenSet.has(messageId)) return true;
    this.seenSet.add(messageId);
    this.seenIds.push(messageId);
    if (this.seenIds.length > SEEN_LIMIT) {
      const drop = this.seenIds.shift();
      if (drop) this.seenSet.delete(drop);
    }
    return false;
  }

  activePhones(): number {
    return this.states.size;
  }
}
