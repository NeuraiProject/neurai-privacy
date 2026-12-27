// Copyright (c) 2026 The Neurai developers. Distributed under the MIT license.
// The browser links the same circuits, key derivation and wallet as the node.
#![allow(dead_code)]
include!("src/protocol.rs");
use std::sync::LazyLock;
use zeroize::{Zeroize, Zeroizing};
const MAX_NOTES: usize = 150_000;
const MAX_PATH_LEAVES: u64 = 1_000_000;
type WalletExtension = ();
static PROFILE: LazyLock<native::Profile> = LazyLock::new(native::Profile::new);

#[link(wasm_import_module = "env")]
extern "C" {
    fn random_bytes(dst: *mut u8, len: usize);
}
fn random(dest: &mut [u8]) -> Result<(), random02::Error> {
    unsafe { random_bytes(dest.as_mut_ptr(), dest.len()) };
    Ok(())
}
random02::register_custom_getrandom!(random);
#[no_mangle]
unsafe fn __getrandom_v03_custom(dst: *mut u8, len: usize) -> Result<(), random04::Error> {
    unsafe { random_bytes(dst, len) };
    Ok(())
}
mod owner_scale {
    use crate::{
        circuit::{node, NoteField as Scalar, Path},
        state::EMPTY,
    };
    include!("ipa/src/paths.rs");
}
mod wallet {
    include!("ipa/native/wallet.rs");

    impl Session {
        // With no actions, decode_page only checks the tree and advances the cursor.
        pub fn empty_range(
            &mut self,
            start: u32,
            end: u32,
            parent: Id,
            last: Id,
            tree: &Tree,
        ) -> Option<()> {
            if self.sealed
                || self.tip == EMPTY
                || self.tip != parent
                || last == EMPTY
                || last == parent
                || self.height.checked_add(1)? != start
                || end < start
                || end > i32::MAX as u32
                || &self.tree != tree
            {
                return None;
            }
            self.tip = last;
            self.height = end;
            Some(())
        }
    }
}
mod disclosure {
    include!("native/disclosure.rs");
    pub fn run(op: u32, scope: &[u8; 68], data: &[u8]) -> Option<Zeroizing<Vec<u8>>> {
        execute(op, scope, data)
    }
}
mod signing {
    use crate::{
        circuit::{Id, Note},
        delivery::Wallet,
        proof::Tx,
        scenario::{bound_deposit, Sample},
        spend::Kind,
        PROFILE,
    };
    pub const JOURNAL_DOMAIN: &[u8] = b"Neurai/Seldon/journal/v1";
    pub fn deposit(payer: &Wallet, funding: Id, amount: u64, ctx: Id) -> (Note, Tx) {
        let s = bound_deposit(payer, funding, amount, ctx);
        (s.relation.note, PROFILE.engine.prove(&s))
    }
    pub fn spend(_: Kind, s: &Sample) -> Tx {
        PROFILE.engine.prove(s)
    }
}

use circuit::Id;
use sha2::{Digest, Sha256};
use std::cell::RefCell;

// One wallet per WASM instance. No caller-supplied pointers or handles.
struct Local {
    scope: [u8; 68],
    session: wallet::Session,
    state: state::State,
}
fn take<const N: usize>(data: &mut &[u8]) -> Option<[u8; N]> {
    let (a, b) = data.split_at_checked(N)?;
    *data = b;
    a.try_into().ok()
}
fn eligible(script: &[u8]) -> bool {
    matches!(script, [0xa9,20,..,0x87] if script.len()==23)
        || matches!(script,[0x51..=0x53,32,..] if script.len()==34)
}
impl Local {
    // Reconstruct the public tree and check each proof against its real input
    // context before handing the corresponding page to the native wallet.
    fn block(&mut self, mut data: &[u8]) -> Option<()> {
        let header = take::<68>(&mut data)?;
        let mut page = header.to_vec();
        let mut rows = Vec::new();
        let network = self.scope[..36].try_into().ok()?;
        let pool: Id = Sha256::digest(&self.scope[36..]).into();
        while !data.is_empty() {
            if rows.len() >= native::LIMIT {
                return None;
            }
            let txid = take::<32>(&mut data)?;
            let len = take::<2>(&mut data)?;
            let (body, rest) = data.split_at_checked(u16::from_le_bytes(len) as usize)?;
            data = rest;
            let mut tx = native::carrier(body)?;
            tx.context = Some(
                if let circuit::Action::Deposit { funding, .. } = tx.action {
                    let prev = take::<44>(&mut data)?;
                    let [n] = take::<1>(&mut data)?;
                    let (script, rest) = data.split_at_checked(n as usize)?;
                    data = rest;
                    if !eligible(script) || funding != Id::from(Sha256::digest(&prev[..36])) {
                        return None;
                    }
                    native_flow::context(network, pool, &prev, script)
                } else {
                    native_flow::spend_context(network, pool, u64::from_le_bytes(take(&mut data)?))
                },
            );
            rows.push(tx);
            page.extend(txid);
            page.extend(len);
            page.extend(body);
        }
        if !PROFILE.apply(&mut self.state, &rows) {
            return None;
        }
        page.splice(68..68, self.state.checkpoint());
        self.session.page(&page, false)
    }
}
const LIMIT: usize = 2 * 1024 * 1024;
thread_local! {
    static LOCAL:RefCell<Option<Local>>=const{RefCell::new(None)};
    static IO:RefCell<Zeroizing<Vec<u8>>>=RefCell::new(Zeroizing::new(vec![0;LIMIT]));
}
#[no_mangle]
pub fn buffer() -> *mut u8 {
    IO.with_borrow_mut(|b| b.as_mut_ptr())
}

fn dispatch(op: u32, index: u32, mut input: &[u8]) -> Option<Zeroizing<Vec<u8>>> {
    if op == 0 {
        return Some(Zeroizing::new(PROFILE.id.as_bytes().to_vec()));
    }
    if op == 1 {
        LOCAL.with_borrow_mut(|wallet| *wallet = None);
        return Some(Default::default());
    }
    if op == 2 {
        let genesis = take(&mut input)?;
        let addr = delivery::address::Scope::for_genesis(&genesis);
        addr.parse(std::str::from_utf8(input).ok()?)?;
        return Some(Default::default());
    }
    if (10..=15).contains(&op) {
        let scope = take(&mut input)?;
        return disclosure::run(op - 10, &scope, input);
    }
    if op == 3 {
        let scope = take::<68>(&mut input)?;
        let seed = Zeroizing::new(take::<64>(&mut input)?);
        let parent = take(&mut input)?;
        if !input.is_empty() || hex::encode(&scope[36..]) != PROFILE.id {
            return None;
        }
        let mut session = wallet::Session::new(&scope, &seed, index)?;
        session.start(parent, &[], true)?;
        LOCAL.with_borrow_mut(|wallet| {
            *wallet = Some(Local {
                scope,
                session,
                state: state::State::new(Default::default()),
            })
        });
        return Some(Default::default());
    }
    LOCAL.with_borrow_mut(|slot| {
        let w = slot.as_mut()?;
        let result = match op {
            4 => {
                w.block(input)?;
                vec![]
            }
            16 => {
                let start = u32::from_le_bytes(take(&mut input)?);
                let parent = take(&mut input)?;
                let last = take(&mut input)?;
                if !input.is_empty() {
                    return None;
                }
                w.session
                    .empty_range(start, index, parent, last, &w.state.tree)?;
                // Empty blocks still age spend anchors. After WINDOW identical
                // roots every further empty transition leaves this state unchanged.
                for _ in 0..((index - start + 1) as usize).min(state::WINDOW) {
                    if !PROFILE.apply(&mut w.state, &[]) {
                        return None;
                    }
                }
                vec![]
            }
            // Compare the independently replayed commitment and spend counts.
            17 if input.is_empty() => w.state.checkpoint()[4..20].to_vec(),
            5 => {
                w.session.finish(input.try_into().ok()?, index)?;
                vec![]
            }
            6 => w.session.summary(1, index)?.into_bytes(),
            7 => w.session.list(index, 100)?.into_bytes(),
            8 => {
                let [kind] = take::<1>(&mut input)?;
                let payload = input.get(52..)?;
                if matches!(kind, 1 | 3) && !eligible(payload) {
                    return None;
                }
                let mut descriptor = input.to_vec();
                if kind == 3 {
                    descriptor.truncate(52);
                    descriptor.extend(Sha256::digest(payload));
                }
                w.session.prove(&descriptor, kind as u32, index)?
            }
            _ => return None,
        };
        Some(Zeroizing::new(result))
    })
}

// A malformed block invalidates the entire scan. Errors never expose partial
// balances, a plaintext journal, or Rust memory addresses to the application.
#[no_mangle]
pub fn run(op: u32, index: u32, len: usize) -> i32 {
    if len > LIMIT {
        return -1;
    }
    IO.with_borrow_mut(|io| {
        let result = dispatch(op, index, &io[..len]);
        io[..len].zeroize();
        if let Some(output) = result {
            if output.len() <= LIMIT {
                io[..output.len()].copy_from_slice(&output);
                return output.len() as i32;
            }
        }
        if matches!(op, 3..=5 | 16 | 17) {
            LOCAL.with_borrow_mut(|w| *w = None)
        }
        -1
    })
}
