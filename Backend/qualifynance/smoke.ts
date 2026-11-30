import assert from "node:assert/strict";
import {randomUUID} from "node:crypto";

import {
  binding,
  pool,
  withFinanceLock
} from "./lib/postgres";

import {requestUser} from "./app/chatgpt-auth";
import {GET,PUT} from "./app/api/finance/route";

import {
  empty,
  generateMonthly,
  priceQuote
} from "./public/finance/model.js";

const id="smoke-"+randomUUID();

try {

  await withFinanceLock(async()=>{
    await binding.prepare("BEGIN").run();

    try {

      await requestUser.run({
        userId:id,
        email:id+"@example.invalid",
        displayName:"Teste",
        fullName:null
      },async()=>{

        const first=await GET();

        assert.equal(first.status,200);

        const initial=await first.json();

        assert.equal(initial.revision,0);

        const state=empty();

        state.clients=[{
          id:"client-test",
          name:"Cliente de teste"
        }];

        const save=(revision:number)=>
          PUT(new Request(
            "http://localhost/api/finance",
            {
              method:"PUT",
              body:JSON.stringify({
                revision,state
              })
            }
          ));

        const created=await save(0);
        assert.equal(created.status,200);

        const changed=await save(1);
        assert.equal(changed.status,200);

        const duplicated=await save(1);
        assert.equal(duplicated.status,409);

        const result=await GET();

        assert.equal(result.status,200);
        assert.equal((await result.json()).revision,2);

      });

    } finally {
      await binding.prepare("ROLLBACK").run();
    }
  });

  const model=empty();

  model.clients=[{
    id:"c",name:"Teste"
  }];

  model.contracts=[{
    id:"contract",
    client:"c",
    name:"Mensalidade",
    unit:"accounting",
    amount:10000,
    day:10,
    start:"2030-01",
    active:true
  }];

  assert.equal(generateMonthly(model,"2030-01"),1);
  assert.equal(generateMonthly(model,"2030-01"),0);

  model.clients[0].archivedAt="2030-01-15";

  assert.equal(generateMonthly(model,"2030-02"),0);

  const quote=priceQuote({
    unit:"core",
    fixed:100,
    margin:20,
    taxes:0,
    routines:[],
    rates:{}
  });

  assert.deepEqual(quote.errors,[]);
  assert.equal(quote.target,12500);

  console.log("OK: PostgreSQL e API financeira.");
  console.log("OK: Controle de revisoes.");
  console.log("OK: Mensalidades sem duplicidade.");
  console.log("OK: Arquivamento de clientes.");
  console.log("OK: Precificacao.");
  console.log("OK: Registros de teste revertidos.");

} finally {
  await pool.end();
}