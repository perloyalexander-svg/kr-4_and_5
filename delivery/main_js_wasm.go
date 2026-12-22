//go:build js && wasm

package main

import (
	"strconv"
	"syscall/js"
	"time"
)

var (
	window               = js.Global()
	document             = window.Get("document")
	callbacks            []js.Func
	calculatorBindings   []eventBinding
	calculatorRoot       js.Value
	cartUpdateSubscribed bool
	numberFormat         = window.Get("Intl").Get("NumberFormat").New("ru-RU")
)

type eventBinding struct {
	target   js.Value
	event    string
	callback js.Func
}

func element(id string) js.Value {
	return document.Call("getElementById", id)
}

func formatPrice(value int) string {
	return numberFormat.Call("format", value).String()
}

func readOrderTotal() int {
	value := element("delivery-order-total").Get("value").String()
	parsed, err := strconv.ParseFloat(value, 64)
	if err != nil || parsed < 0 {
		return 0
	}
	return int(parsed)
}

func renderEstimate() {
	zoneField := element("delivery-zone")
	totalField := element("delivery-order-total")
	expressField := element("delivery-express")
	if zoneField.IsNull() || zoneField.IsUndefined() || totalField.IsNull() || totalField.IsUndefined() || expressField.IsNull() || expressField.IsUndefined() {
		return
	}

	zone := zoneField.Get("value").String()
	express := expressField.Get("checked").Bool()
	result := calculateDelivery(zone, readOrderTotal(), express)

	element("delivery-cost").Set("textContent", formatPrice(result.cost)+" ₽")
	element("delivery-time").Set("textContent", result.time)
	element("delivery-note").Set("textContent", result.note)

	pickup := zone == "pickup"
	expressField.Set("disabled", pickup)
	if pickup {
		expressField.Set("checked", false)
	}
}

func retain(handler func(js.Value, []js.Value) any) js.Func {
	callback := js.FuncOf(handler)
	callbacks = append(callbacks, callback)
	return callback
}

func bindCalculatorEvent(target js.Value, event string, handler func(js.Value, []js.Value) any) {
	callback := js.FuncOf(handler)
	target.Call("addEventListener", event, callback)
	calculatorBindings = append(calculatorBindings, eventBinding{target: target, event: event, callback: callback})
}

func clearCalculatorEvents() {
	for _, binding := range calculatorBindings {
		binding.target.Call("removeEventListener", binding.event, binding.callback)
		binding.callback.Release()
	}
	calculatorBindings = nil
}

func startCalculator() bool {
	root := element("delivery-calculator")
	if root.IsNull() || root.IsUndefined() {
		return false
	}
	if !calculatorRoot.IsUndefined() && calculatorRoot.Equal(root) {
		return true
	}
	clearCalculatorEvents()
	calculatorRoot = root

	for _, id := range []string{"delivery-zone", "delivery-order-total", "delivery-express"} {
		control := element(id)
		for _, eventName := range []string{"change", "input"} {
			bindCalculatorEvent(control, eventName, func(this js.Value, args []js.Value) any {
				renderEstimate()
				return nil
			})
		}
	}

	bindCalculatorEvent(element("delivery-cart-button"), "click", func(this js.Value, args []js.Value) any {
		cartTotal, err := strconv.ParseFloat(root.Get("dataset").Get("cartTotal").String(), 64)
		if err != nil || cartTotal < 0 {
			cartTotal = 0
		}
		input := element("delivery-order-total")
		input.Set("value", strconv.FormatFloat(cartTotal, 'f', 0, 64))
		renderEstimate()
		input.Call("focus")
		return nil
	})

	if !cartUpdateSubscribed {
		window.Call("addEventListener", "delivery:cart-updated", retain(func(this js.Value, args []js.Value) any {
			renderEstimate()
			return nil
		}))
		cartUpdateSubscribed = true
	}

	renderEstimate()
	return true
}

func main() {
	window.Set("masterReply", retain(func(this js.Value, args []js.Value) any {
		question := ""
		if len(args) > 0 {
			question = args[0].String()
		}
		return masterReply(question)
	}))

	ticker := time.NewTicker(250 * time.Millisecond)
	defer ticker.Stop()
	for range ticker.C {
		startCalculator()
	}
}
