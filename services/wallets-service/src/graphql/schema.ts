import { gql } from "apollo-server-express";

export const typeDefs = gql`
  type Wallet {
    id: ID!
    userId: ID!
    currency: String!
    available: Float!
    total: Float!
  }

  type LedgerEntry {
    id: ID!
    walletId: ID!
    relatedWalletId: ID
    txId: String!
    amount: Float!
    side: String!
    type: String!
    createdAt: String!
  }

  type Query {
    wallet(id: ID!): Wallet
    balance(walletId: ID!): Wallet
    ledger(walletId: ID!, limit: Int = 50, skip: Int = 0): [LedgerEntry!]!
  }

  type Mutation {
    transfer(fromWalletId: ID!, toWalletId: ID!, amount: Float!): String! # returns txId
  }
`;
