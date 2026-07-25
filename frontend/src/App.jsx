import { useEffect, useMemo, useState } from 'react'
import { ethers } from 'ethers'
import { AWESOME_GAME_ABI, TOKEN_OPTIONS } from './awesomeGameAbi'
import './App.css'

function App() {
  const RECIPIENT = '0xf16095EEFBA8B88fe92180c1aca76B17ea68B101'

  const [status, setStatus] = useState('')
  const [txHash, setTxHash] = useState('')

  const [provider, setProvider] = useState(null)
  const [signer, setSigner] = useState(null)
  const [walletAddress, setWalletAddress] = useState('')
  const [chainId, setChainId] = useState('')

  const [contractAddress, setContractAddress] = useState(
    import.meta.env.VITE_CONTRACT_ADDRESS || ''
  )

  // Mint (single)
  const [mintTo, setMintTo] = useState('')
  const [mintTokenId, setMintTokenId] = useState('0')
  const [mintAmount, setMintAmount] = useState('')

  // Mint (batch) 
  const [mintBatchTo, setMintBatchTo] = useState('')
  const [mintBatchId1, setMintBatchId1] = useState('1')
  const [mintBatchAmt1, setMintBatchAmt1] = useState('')
  const [mintBatchId2, setMintBatchId2] = useState('2')
  const [mintBatchAmt2, setMintBatchAmt2] = useState('')

  // Transfer (single)
  const [xferTokenId, setXferTokenId] = useState('0')
  const [xferAmount, setXferAmount] = useState('')

  // Transfer (batch)
  const [xferBatchId1, setXferBatchId1] = useState('1')
  const [xferBatchAmt1, setXferBatchAmt1] = useState('')
  const [xferBatchId2, setXferBatchId2] = useState('3')
  const [xferBatchAmt2, setXferBatchAmt2] = useState('')

  const contract = useMemo(() => {
    if (!signer) return null
    if (!ethers.isAddress(contractAddress)) return null
    return new ethers.Contract(contractAddress, AWESOME_GAME_ABI, signer)
  }, [signer, contractAddress])

  useEffect(() => {
    if (!walletAddress) return
    setMintTo(walletAddress)
    setMintBatchTo(walletAddress)
  }, [walletAddress])

  function parseUInt(value) {
    const trimmed = String(value ?? '').trim()
    if (!trimmed) throw new Error('Amount is required')
    if (!/^[0-9]+$/.test(trimmed)) throw new Error('Amount must be an integer')
    return BigInt(trimmed)
  }

  function resetUiMessages() {
    setStatus('')
    setTxHash('')
  }

  async function connectWallet() {
    resetUiMessages()
    try {
      if (!window.ethereum) {
        setStatus('MetaMask (or another injected wallet) not found in this browser.')
        return
      }

      const p = new ethers.BrowserProvider(window.ethereum)
      await p.send('eth_requestAccounts', [])
      const s = await p.getSigner()
      const addr = await s.getAddress()
      const net = await p.getNetwork()

      setProvider(p)
      setSigner(s)
      setWalletAddress(addr)
      setChainId(net.chainId.toString())
      setStatus('Wallet connected.')
    } catch (err) {
      setStatus(err?.shortMessage || err?.message || String(err))
    }
  }

  async function ensureReady() {
    if (!signer || !provider || !walletAddress) {
      throw new Error('Connect your wallet first.')
    }
    if (!ethers.isAddress(contractAddress)) {
      throw new Error('Enter a valid contract address.')
    }
    if (!contract) {
      throw new Error('Contract is not ready.')
    }
    return contract
  }

  function tokenSelect(value, onChange) {
    return (
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {TOKEN_OPTIONS.map((t) => (
          <option key={t.id.toString()} value={t.id.toString()}>
            {t.label}
          </option>
        ))}
      </select>
    )
  }

  async function onMint() {
    resetUiMessages()
    try {
      const c = await ensureReady()
      if (!ethers.isAddress(mintTo)) throw new Error('Enter a valid “to” address.')
      const id = BigInt(mintTokenId)
      const amount = parseUInt(mintAmount)

      setStatus('Sending mint() transaction...')
      const tx = await c.mint(mintTo, id, amount, '0x')
      setTxHash(tx.hash)
      setStatus('Waiting for confirmation...')
      await tx.wait()
      setStatus('mint() confirmed.')
    } catch (err) {
      setStatus(err?.shortMessage || err?.message || String(err))
    }
  }

  async function onMintBatch() {
    resetUiMessages()
    try {
      const c = await ensureReady()
      if (!ethers.isAddress(mintBatchTo)) throw new Error('Enter a valid “to” address.')

      const rows = [
        { id: BigInt(mintBatchId1), amt: mintBatchAmt1 },
        { id: BigInt(mintBatchId2), amt: mintBatchAmt2 },
      ]

      const filtered = rows
        .map((r) => ({ id: r.id, amount: String(r.amt ?? '').trim() }))
        .filter((r) => r.amount !== '' && r.amount !== '0')

      if (filtered.length === 0) throw new Error('Enter at least one non-zero batch amount.')

      const ids = filtered.map((r) => r.id)
      const amounts = filtered.map((r) => parseUInt(r.amount))

      setStatus('Sending mintBatch() transaction...')
      const tx = await c.mintBatch(mintBatchTo, ids, amounts, '0x')
      setTxHash(tx.hash)
      setStatus('Waiting for confirmation...')
      await tx.wait()
      setStatus('mintBatch() confirmed.')
    } catch (err) {
      setStatus(err?.shortMessage || err?.message || String(err))
    }
  }

  async function onSafeTransferFrom() {
    resetUiMessages()
    try {
      const c = await ensureReady()
      const id = BigInt(xferTokenId)
      const amount = parseUInt(xferAmount)

      setStatus('Sending safeTransferFrom() transaction...')
      const tx = await c.safeTransferFrom(walletAddress, RECIPIENT, id, amount, '0x')
      setTxHash(tx.hash)
      setStatus('Waiting for confirmation...')
      await tx.wait()
      setStatus('safeTransferFrom() confirmed.')
    } catch (err) {
      setStatus(err?.shortMessage || err?.message || String(err))
    }
  }

  async function onSafeBatchTransferFrom() {
    resetUiMessages()
    try {
      const c = await ensureReady()

      const rows = [
        { id: BigInt(xferBatchId1), amt: xferBatchAmt1 },
        { id: BigInt(xferBatchId2), amt: xferBatchAmt2 },
      ]

      const filtered = rows
        .map((r) => ({ id: r.id, amount: String(r.amt ?? '').trim() }))
        .filter((r) => r.amount !== '' && r.amount !== '0')

      if (filtered.length === 0) throw new Error('Enter at least one non-zero batch amount.')

      const ids = filtered.map((r) => r.id)
      const amounts = filtered.map((r) => parseUInt(r.amount))

      setStatus('Sending safeBatchTransferFrom() transaction...')
      const tx = await c.safeBatchTransferFrom(walletAddress, RECIPIENT, ids, amounts, '0x')
      setTxHash(tx.hash)
      setStatus('Waiting for confirmation...')
      await tx.wait()
      setStatus('safeBatchTransferFrom() confirmed.')
    } catch (err) {
      setStatus(err?.shortMessage || err?.message || String(err))
    }
  }

  return (
    <div className="page">
      <header className="header">
        <h1>AwesomeGame Admin</h1>
        <p className="subtitle">
          ERC-1155 mint + transfer UI (owner-only mint).
        </p>
      </header>

      <section className="card">
        <h2>Connection</h2>
        <div className="grid">
          <label>
            Contract address
            <input
              value={contractAddress}
              onChange={(e) => setContractAddress(e.target.value)}
              placeholder="0x..."
            />
          </label>

          <button className="primary" onClick={connectWallet}>
            Connect Wallet
          </button>
        </div>

        <div className="meta">
          <div>
            <span className="k">Wallet</span>
            <span className="v">{walletAddress || '-'}</span>
          </div>
          <div>
            <span className="k">Chain ID</span>
            <span className="v">{chainId || '-'}</span>
          </div>
          <div>
            <span className="k">Recipient</span>
            <span className="v">{RECIPIENT}</span>
          </div>
        </div>

        {(status || txHash) && (
          <div className="status">
            {status && <div className="line">{status}</div>}
            {txHash && (
              <div className="line">
                Tx: <code>{txHash}</code>
              </div>
            )}
          </div>
        )}
      </section>

      <section className="card">
        <h2>mint()</h2>
        <div className="grid">
          <label>
            Token
            {tokenSelect(mintTokenId, setMintTokenId)}
          </label>
          <label>
            Amount
            <input
              value={mintAmount}
              onChange={(e) => setMintAmount(e.target.value)}
              placeholder="e.g. 500"
              inputMode="numeric"
            />
          </label>
          <label>
            To
            <input
              value={mintTo}
              onChange={(e) => setMintTo(e.target.value)}
              placeholder="0x..."
            />
          </label>

          <button className="primary" onClick={onMint}>
            Mint
          </button>
        </div>
      </section>

      <section className="card">
        <h2>mintBatch()</h2>
        <div className="grid">
          <label>
            To
            <input
              value={mintBatchTo}
              onChange={(e) => setMintBatchTo(e.target.value)}
              placeholder="0x..."
            />
          </label>
          <div className="row">
            <label>
              Token #1
              {tokenSelect(mintBatchId1, setMintBatchId1)}
            </label>
            <label>
              Amount #1
              <input
                value={mintBatchAmt1}
                onChange={(e) => setMintBatchAmt1(e.target.value)}
                placeholder="e.g. 200"
                inputMode="numeric"
              />
            </label>
          </div>
          <div className="row">
            <label>
              Token #2
              {tokenSelect(mintBatchId2, setMintBatchId2)}
            </label>
            <label>
              Amount #2
              <input
                value={mintBatchAmt2}
                onChange={(e) => setMintBatchAmt2(e.target.value)}
                placeholder="e.g. 50"
                inputMode="numeric"
              />
            </label>
          </div>

          <button className="primary" onClick={onMintBatch}>
            Mint Batch
          </button>
        </div>
        <p className="hint">Leave an amount blank (or 0) to skip that row.</p>
      </section>

      <section className="card">
        <h2>safeTransferFrom()</h2>
        <div className="grid">
          <label>
            Token
            {tokenSelect(xferTokenId, setXferTokenId)}
          </label>
          <label>
            Amount
            <input
              value={xferAmount}
              onChange={(e) => setXferAmount(e.target.value)}
              placeholder="e.g. 10"
              inputMode="numeric"
            />
          </label>
          <label>
            To (fixed)
            <input value={RECIPIENT} readOnly />
          </label>

          <button className="primary" onClick={onSafeTransferFrom}>
            Transfer
          </button>
        </div>
      </section>

      <section className="card">
        <h2>safeBatchTransferFrom()</h2>
        <div className="grid">
          <div className="row">
            <label>
              Token #1
              {tokenSelect(xferBatchId1, setXferBatchId1)}
            </label>
            <label>
              Amount #1
              <input
                value={xferBatchAmt1}
                onChange={(e) => setXferBatchAmt1(e.target.value)}
                placeholder="e.g. 5"
                inputMode="numeric"
              />
            </label>
          </div>
          <div className="row">
            <label>
              Token #2
              {tokenSelect(xferBatchId2, setXferBatchId2)}
            </label>
            <label>
              Amount #2
              <input
                value={xferBatchAmt2}
                onChange={(e) => setXferBatchAmt2(e.target.value)}
                placeholder="e.g. 1"
                inputMode="numeric"
              />
            </label>
          </div>
          <label>
            To (fixed)
            <input value={RECIPIENT} readOnly />
          </label>

          <button className="primary" onClick={onSafeBatchTransferFrom}>
            Transfer Batch
          </button>
        </div>
        <p className="hint">Leave an amount blank (or 0) to skip that row.</p>
      </section>
    </div>
  )
}

export default App
