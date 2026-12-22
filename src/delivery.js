const goRuntime = new Go()

WebAssembly.instantiateStreaming(fetch('/delivery.wasm'), goRuntime.importObject)
  .then(({ instance }) => goRuntime.run(instance))
  .catch((error) => {
    console.error('Не удалось запустить калькулятор доставки на Go/WASM:', error)
  })
