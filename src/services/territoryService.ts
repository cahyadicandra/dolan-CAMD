import { AnswerKey } from '../types';

export interface TerritoryServiceListener {
  onPick?: (row: number, col: number) => void;
  onVote?: (key: AnswerKey) => void;
  onSubmit?: (key: AnswerKey) => void;
}

class TerritoryService {
  private listener: TerritoryServiceListener = {};

  setListener(listener: TerritoryServiceListener) {
    this.listener = listener;
  }

  pick(row: number, col: number) {
    if (this.listener.onPick) {
      this.listener.onPick(row, col);
    }
  }

  vote(key: AnswerKey) {
    if (this.listener.onVote) {
      this.listener.onVote(key);
    }
  }

  submit(key: AnswerKey) {
    if (this.listener.onSubmit) {
      this.listener.onSubmit(key);
    }
  }
}

export const territoryService = new TerritoryService();
