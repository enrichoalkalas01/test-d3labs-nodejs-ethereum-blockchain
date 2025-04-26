# BAYC NFT Owners ETH Balance Tracker

Project ini adalah REST API sederhana menggunakan **Node.js** dan **Ethers.js** untuk menghitung total saldo ETH dari semua pemilik NFT Bored Ape Yacht Club (BAYC) pada rentang waktu tertentu.

## Notes
- Untuk Penggunaan Epoch Time disarankan Range nya untuk 30 Menit saja dikarenakan jika lebih dari itu, waktu untuk mendapatkan data nya akan sangat lama. misal nya seperti ini :
    - Start : '2024-04-01 00:30:00'
    - End : '2024-04-01 01:00:00'
- Untuk API URL Bisa menggunakan URL apa saja yang disupport oleh web3js
- Untuk Query By Params bisa ditambahkan dan diconvert menggunakan moment.js untuk bisa masuk ke time milis atau epoch time


## Fitur

- Mencari block number berdasarkan epoch timestamp.
- Mengambil event `Transfer` dari smart contract BAYC di Ethereum.
- Menghitung semua saldo ETH dari pemilik NFT aktif pada waktu tertentu.
- Menggunakan provider dari **Alchemy** atau **Infura**.

## Struktur File

- `index.js` (atau file utama API) — berisi semua logic untuk fetch events dan menghitung total ETH.
- `.env` — berisi konfigurasi API URL dan API Key untuk provider Ethereum.

## Instalasi

1. **Clone repository ini**
   ```bash
   git clone [https://github.com/username/bayc-eth-balance-tracker.git](https://github.com/enrichoalkalas01/test-d3labs-nodejs-ethereum-blockchain)
   cd bayc-eth-balance-tracker
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Buat file `.env`**
   ```
   ALCHEMY_API_URL=https://eth-mainnet.g.alchemy.com/v2/your_alchemy_api_key
   ALCHEMY_API_KEY=your_alchemy_api_key
   # Atau bisa juga pakai Infura
   ALCHEMY_API_URL=https://mainnet.infura.io/v3/your_infura_project_id
   ```

4. **Jalankan project**
   ```bash
   node index.js
   ```

## Contoh Penggunaan

API ini memiliki 1 endpoint utama:

### `GET /handlerWeb3`

**Response:**
```json
{
  "startEpochMillis": 1711921800000,
  "endEpochMillis": 1711923600000,
  "totalEth": {
    "total": "12345.6789",
    "owners": "Found 300 unique BAYC owners"
  }
}
```

- **startEpochMillis** — Waktu awal dalam epoch milliseconds.
- **endEpochMillis** — Waktu akhir dalam epoch milliseconds.
- **totalEth.total** — Total saldo ETH dari semua pemilik NFT.
- **totalEth.owners** — Jumlah unik pemilik NFT dalam rentang waktu tersebut.

## Contoh cURL Request

```bash
curl -X GET http://localhost:3000/handlerWeb3 \
  -H "Content-Type: application/json"
```

## Penjelasan Teknis

- **getBlockFromEpoch(epochTime)**  
  Melakukan binary search untuk mencari block number berdasarkan waktu (`epochTime`).

- **getTransferEventsInBatches(startBlock, endBlock, batchSize)**  
  Mengambil event `Transfer` dari smart contract BAYC dalam rentang block tertentu dengan batch size.

- **getTotalETHValueAtTime(startEpoch, endEpoch)**  
  Mencari semua event `Transfer`, membangun peta pemilik NFT, mengambil saldo ETH dari para pemilik tersebut di akhir block, dan menjumlahkan semuanya.

## Dependencies

- [ethers.js](https://docs.ethers.org/v5/)
- [moment.js](https://momentjs.com/)

Install dengan:
```bash
npm install ethers moment
```

## Notes

- Pastikan Anda menggunakan API key dari provider Ethereum yang aktif dan memiliki kuota.
- Query event dan balance dari banyak address bisa memakan waktu lama, tergantung jaringan dan jumlah data.
- Untuk efisiensi, batch size bisa disesuaikan (default `1000` block).

## License

MIT License.

