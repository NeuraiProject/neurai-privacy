export type Amount = string | number | bigint
export type Rpc = (method: string, params: unknown[]) => Promise<unknown>
export const PROFILE: string
export const TESTNET: string
export function isSeldonAddress(value: unknown, genesis?: string): boolean
export interface Tip {
  height: number
  blockhash: string
}
export interface SeldonUpdates {
  format: 'seldon-updates-v1'
  genesis: string
  profile: string
  activation_height: number
  startheight: number
  endheight: number
  previousblockhash: string
  blockhash: string
  leaves: number
  spent: number
  blocks: Array<{
    height: number
    hash: string
    previousblockhash: string
    tx: Array<{ txid: string; hex: string }>
  }>
}
export interface State extends Tip {
  updates_max_blocks?: number
  protocol: 'Seldon'
  version: 1
  profile: string
  active: boolean
  balance: string
  deposited: string
  outflow: string
  leaves: number
  spent: number
}
export interface Activation {
  activation_height: number
  active_at_tip: boolean
  active_for_next_block: boolean
}
export interface Balance {
  height: number
  confirmed: string
  immature: string
  pending: string
  reserved: string
  spent: string
  orphaned: string
}
export interface Receipt {
  txid: string
  account: number
  amount: string
  status: string
  confirmations: number
  spent_by: string
}
export interface PaymentProof extends Tip {
  txid: string
  profile: string
  genesis: string
  amount: string
  destination: string
  proof: string
}
export interface Session {
  address: string
  handle: string
  access: 'incoming' | 'audit'
  expires_in: number
}
export interface AuditEvent {
  txid: string
  height: number
  action: 1 | 2 | 3 | 4 | 5
  receipts: { slot: number; amount: string }[]
  spent_notes?: { txid: string; slot: number; amount: string }[]
  destination?: string
  sent?: string
  withdrawn?: string
  payout_script?: string
  pool_fee?: string
  partial?: boolean
}
export interface Scan {
  format: 'seldon-scan-v1' | 'seldon-audit-report-v1'
  scope: 'one_account_confirmed_only'
  unit: 'XNA_base_units'
  genesis: string
  profile: string
  activation_height: number
  address: string
  access: 'incoming' | 'audit'
  startheight: number
  endheight: number
  blockhash: string
  received_including_change: string
  events: AuditEvent[]
  opening_balance?: string
  spent_notes_total?: string
  closing_balance?: string
  partial_events?: number
}
export interface AuditReport extends Required<Scan> {
  access: 'audit'
  format: 'seldon-audit-report-v1'
}
export interface SeldonClient {
  status(): Promise<{ activation: Activation; pool: State }>
  updates(start: number, end: number): Promise<SeldonUpdates>
  newAddress(): Promise<string>
  balance(account?: number, minconf?: number): Promise<Balance>
  transactions(count?: number, skip?: number): Promise<Receipt[]>
  restore(count?: number): Promise<unknown>
  rescan(mode?: 'status' | 'check' | 'abort' | 'resume' | 'start'): Promise<unknown>
  deposit(
    txid: string,
    vout: number,
    amount: Amount,
    fee: Amount,
    account?: number,
  ): Promise<string>
  prepareDeposit(
    txid: string,
    vout: number,
    amount: Amount,
    fee: Amount,
    account?: number,
  ): Promise<string>
  send(amount: Amount, fee: Amount, address: string, account?: number): Promise<string>
  withdraw(amount: Amount, fee: Amount, destination: string, account?: number): Promise<string>
  payment(txid?: string): Promise<Record<string, unknown>>
  retry(
    original: string,
    current: string,
    tip: string,
    action: 'relay' | 'reprove',
  ): Promise<string>
  paymentProof(txid: string, height: number, account?: number): Promise<PaymentProof>
  verifyPayment(
    txid: string,
    height: number,
    address: string,
    amount: Amount,
    proof: string,
  ): Promise<Tip & { valid: boolean; output: 0 }>
  exportViewKey(account?: number): Promise<string>
  exportAuditKey(account?: number): Promise<string>
  importKey(key: string, expectedAddress: string): Promise<Session>
  forget(handle: string): Promise<boolean>
  scan(handle: string, start?: number, end?: number): Promise<Scan>
  report(handle: string, start?: number, end?: number): Promise<AuditReport>
  withReadKey<T>(
    key: string,
    expectedAddress: string,
    review: (session: Session) => Promise<T>,
  ): Promise<T>
}
export function createSeldonClient(rpc: Rpc, options?: { genesis?: string }): SeldonClient
export interface LocalWallet {
  address(account?: number): string
  exportViewKey(account?: number): string
  exportAuditKey(account?: number): string
  sync(rpc: Rpc): Promise<Tip>
  balance(account?: number): Balance
  transactions(skip?: number): Receipt[]
  /** Unsigned deposit. Sign only the transparent funding input. */
  prepareDeposit(
    previousTx: string,
    vout: number,
    amount: Amount,
    fee: Amount,
    account?: number,
  ): string
  /** Returns a transaction for explicit broadcast. */
  send(amount: Amount, fee: Amount, address: string, account?: number): string
  withdraw(amount: Amount, fee: Amount, payoutScriptHex: string, account?: number): string
  paymentProof(txid: string, account?: number): PaymentProof
  verifyPayment(
    txid: string,
    height: number,
    address: string,
    amount: Amount,
    proof: string,
  ): boolean
  close(): void
}
export interface LocalOptions {
  wasm: Uint8Array | ArrayBuffer
  seed: Uint8Array
  genesis?: string
  accounts?: number
  activationHeight?: number
}
export function createLocalWallet(options: LocalOptions): Promise<LocalWallet>
