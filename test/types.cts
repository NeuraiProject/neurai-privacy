import Seldon = require('@neuraiproject/neurai-privacy')
const reader: Seldon.SeldonClient = Seldon.createSeldonClient(async () => null)
const result: Promise<Seldon.State> = reader.status().then((value) => value.pool)
