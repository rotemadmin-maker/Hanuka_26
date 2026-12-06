export interface GuessSubmission {
  name: string;
  guess: string;
}

export interface GuessRecord {
  id: string;
  name: string;
  guess: number;
  timestamp: number;
}
