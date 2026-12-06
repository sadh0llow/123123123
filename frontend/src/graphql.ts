import { gql } from '@apollo/client';

export const GAME_FIELDS = gql`
  fragment GameFields on GameState {
    code
    maskedWord
    guessed
    wrong
    attemptsLeft
    winner
    wordSet
    hostConnected
    guesserConnected
  }
`;

export const GET_GAME = gql`
  ${GAME_FIELDS}
  query GetGame($code: String!) {
    game(code: $code) { ...GameFields }
  }
`;

export const CREATE_GAME = gql`
  ${GAME_FIELDS}
  mutation CreateGame { createGame { ...GameFields } }
`;

export const SET_WORD = gql`
  ${GAME_FIELDS}
  mutation SetWord($code: String!, $word: String!) {
    setWord(code: $code, word: $word) { ...GameFields }
  }
`;

export const GUESS_LETTER = gql`
  ${GAME_FIELDS}
  mutation GuessLetter($code: String!, $letter: String!) {
    guessLetter(code: $code, letter: $letter) { ...GameFields }
  }
`;