export const getNameFromScope = (scope: string) => {
  switch (scope) {
    case "all_products":
      return "All Products"
    case "products":
      return "Multiple Products"
    case "collections":
      return "Collections"
    case "categories":
      return "Categories"
    case "cart":
      return "Cart"

    default:
      return undefined
  }
}

export const getTextFromObjective = (objective: string) => {
  switch (objective) {
    case "INCREASE_CONVERSION":
      return "Increase Conversion"
    case "INCREASE_SALES":
      return "Increase Sales"

    default:
      return ""
  }
}

/** Old keypress filter for the threshold inputs: digits and "." only. */
export const allowDecimalKeys = (
  evt: React.KeyboardEvent<HTMLInputElement>
) => {
  if (
    evt.key.length === 1 &&
    !evt.ctrlKey &&
    !evt.metaKey &&
    !/[0-9]|\./.test(evt.key)
  ) {
    evt.preventDefault()
  }
}
