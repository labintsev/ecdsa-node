const express = require("express");
const secp256k1 = require("ethereum-cryptography/secp256k1").secp256k1;
const keccak256 = require("ethereum-cryptography/keccak.js").keccak256;


const app = express();
const cors = require("cors");
const port = 3042;

app.use(cors());
app.use(express.json());

const balances = {
  "0269f63abbdca2c7a9d66988bb571b3cbf43a425557f7c61c6d9f82d66283347cd": 100,
  "028420f2a522b3ab2f95cbf7b6a092ad520337df85f308c8125ebf6b5031303e37": 50,
  "03a4054b881e6f232d8698013310dbd3808e3f8183a882aa1ecf74ceb15bbd15a3": 75,
};

app.get("/balance/:address", (req, res) => {
  const { address } = req.params;
  const balance = balances[address] || 0;
  res.send({ balance });
});

app.post("/send", (req, res) => {
  const transaction = req.body;
  console.log(transaction);
  const { sender, recipient, amount, hexSign } = transaction;

  const transactionData = {
    sender: sender,
    amount: amount,
    recipient: recipient
  };

  /*const senderHash = keccak256(Uint8Array.from(sender));
  const isSigned = secp256k1.verify(hexSign, senderHash, sender);*/
  const transactionString = JSON.stringify(transactionData);
  const transactionHash = keccak256(Uint8Array.from(transactionString));
  const isSigned = secp256k1.verify(hexSign, transactionHash, sender);

  console.log(transaction);
  console.log("Is signed: ", isSigned);
  if (isSigned){
    setInitialBalance(sender);
    setInitialBalance(recipient);
  
    if (balances[sender] < amount) {
      res.status(400).send({ message: "Not enough funds!" });
    } else {
      balances[sender] -= amount;
      balances[recipient] += amount;
      res.send({ balance: balances[sender] });
    }
  }
  else {
    res.status(400).send({ message: "Not signed!" });
  }
});

app.listen(port, () => {
  console.log(`Listening on port ${port}!`);
});

function setInitialBalance(address) {
  if (!balances[address]) {
    balances[address] = 0;
  }
}
