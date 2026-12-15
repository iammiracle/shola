import { useEffect, useState } from "react"
import { MagnifyingGlassIcon } from "@phosphor-icons/react"

import { Button } from "@workspace/ui/components/button"
import { Empty, EmptyDescription, EmptyHeader } from "@workspace/ui/components/empty"
import {
  InputGroup,
  InputGroupAddon,
  InputGroupInput,
} from "@workspace/ui/components/input-group"
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@workspace/ui/components/pagination"
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
} from "@workspace/ui/components/sheet"
import { Spinner } from "@workspace/ui/components/spinner"
import notification from "@/features/merchant/components/notification"
import { ProductOption } from "@/features/merchant/rules/product-option"
import { useRulesStore } from "@/features/merchant/store/rules.store"
import type {
  Rule,
  RuleItem,
  ShopifyProduct,
} from "@/features/merchant/store/types"
import useDebounce from "@/features/merchant/utils/use-debounce"
import { cn } from "@/lib/utils"

const PAGE_SIZE = 20

/** Side sheet to pick the products / collections of a rule (was tagProducts.tsx). */
export function TagProductsSheet(props: {
  open: boolean
  handleModalClose: () => void
  rule: Rule | null
  sendIds: (val: Array<RuleItem>) => void
  alreadySelectedIds: Array<RuleItem>
  scopeHasChanged: boolean
  scope: string
}) {
  const isCollections = props.scope.toUpperCase() === "COLLECTIONS"
  const noun = isCollections ? "collections" : "products"

  return (
    <Sheet
      open={props.open}
      onOpenChange={(open) => {
        if (!open) props.handleModalClose()
      }}
    >
      <SheetContent side="right" className="w-full gap-0 sm:max-w-[400px]">
        <SheetHeader>
          <SheetTitle>Select {noun}</SheetTitle>
          <SheetDescription className="sr-only">
            Choose the {noun} this rule applies to.
          </SheetDescription>
        </SheetHeader>
        {props.open && <TagProducts {...props} />}
      </SheetContent>
    </Sheet>
  )
}

function TagProducts(props: {
  handleModalClose: () => void
  rule: Rule | null
  sendIds: (val: Array<RuleItem>) => void
  alreadySelectedIds: Array<RuleItem>
  scopeHasChanged: boolean
  scope: string
}) {
  const scope = props.scope.toUpperCase()
  const isCollections = scope === "COLLECTIONS"
  const [selectedIds, setSelectedIds] = useState<Array<RuleItem>>([])

  useEffect(() => {
    if (props.rule?.items?.length && !props.scopeHasChanged) {
      setSelectedIds(props.rule.items)
    }
    if (props.alreadySelectedIds.length > 0 && !props.scopeHasChanged) {
      setSelectedIds((prev) => [...prev, ...props.alreadySelectedIds])
    }
  }, [props.rule, props.alreadySelectedIds, props.scopeHasChanged])

  const [searchTerm, setSearchTerm] = useState("")
  const searchProducts = useRulesStore((state) => state.searchProducts)
  const searchCollections = useRulesStore((state) => state.searchCollections)

  const [searchResults, setSearchResults] = useState<Array<ShopifyProduct>>([])
  const [allItems, setAllItems] = useState<Array<ShopifyProduct>>([])
  const [isLoading, setIsLoading] = useState(false)

  // pagination
  const [currentPage, setCurrentPage] = useState(1)
  const [totalPages, setTotalPages] = useState(1)

  const search = (term?: string) => {
    setIsLoading(true)

    // search locally in searchResults
    if (term) {
      const results = searchResults.filter((item) =>
        item?.title.toLowerCase().includes(term.trim().toLowerCase())
      )
      setSearchResults(results)
      setIsLoading(false)
      return
    }

    const load =
      scope === "PRODUCTS"
        ? searchProducts
        : scope === "COLLECTIONS"
          ? searchCollections
          : null
    if (!load) return

    load()
      .then((res) => {
        setSearchResults(res?.data.slice(0, PAGE_SIZE))
        setTotalPages(Math.ceil(res?.data?.length / PAGE_SIZE))
        setAllItems(res?.data)
        setIsLoading(false)
      })
      .catch((err) => {
        console.error(err)
        notification({
          status: "error",
          message: "Something went wrong",
        })
        setIsLoading(false)
      })
  }

  useEffect(() => {
    if (searchResults?.length === 0) {
      search()
    }
  }, [])

  const debouncedValue = useDebounce(searchTerm, 500)

  useEffect(() => {
    if (debouncedValue) {
      search(debouncedValue)
    } else {
      setSearchResults(allItems)
    }
  }, [debouncedValue])

  const removeDuplicates = (arr: Array<RuleItem>) => {
    const uniqueIds: Array<string> = []
    const uniqueArr: Array<RuleItem> = []
    arr.forEach((item) => {
      if (!uniqueIds.includes(item?.id?.toString())) {
        uniqueIds.push(item.id.toString())
        uniqueArr.push(item)
      }
    })
    // convert all ids to string
    uniqueArr.forEach((item) => {
      item.id = item.id.toString()
    })
    return uniqueArr
  }

  const loadPage = (page: number) => {
    setCurrentPage(page)
    setSearchResults(allItems.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE))
  }

  const pageLink = (page: number, disabled = false) => ({
    href: "#",
    "aria-disabled": disabled || undefined,
    className: cn(disabled && "pointer-events-none opacity-50"),
    onClick: (e: React.MouseEvent) => {
      e.preventDefault()
      if (!disabled) loadPage(page)
    },
  })

  const showPagination = totalPages > 1 && !searchTerm

  return (
    <>
      <div className="flex min-h-0 flex-1 flex-col gap-6 px-4 sm:px-6">
        <form className="w-full" onSubmit={(e) => e.preventDefault()}>
          <InputGroup>
            <InputGroupInput
              type="text"
              placeholder={`Search ${isCollections ? "collections" : "products"}`}
              name="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <InputGroupAddon>
              <MagnifyingGlassIcon />
            </InputGroupAddon>
          </InputGroup>
        </form>

        {isLoading && searchResults?.length === 0 && (
          <div className="flex items-center justify-center">
            <Spinner className="size-10 text-muted-foreground" />
          </div>
        )}

        {searchResults?.length > 0 && (
          <ul className="no-scrollbar flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pb-6">
            {searchResults?.map((product) => (
              <ProductOption
                key={product?.id}
                product={{ ...product, product_id: product?.id }}
                addToList={(val) => {
                  // products, all products and collections all add to the list
                  if (
                    scope === "PRODUCTS" ||
                    scope === "ALL_PRODUCTS" ||
                    scope === "COLLECTIONS"
                  ) {
                    setSelectedIds([...selectedIds, val])
                  }
                }}
                removeFromList={(id) => {
                  setSelectedIds(
                    selectedIds.filter(
                      (item) => item.id.toString() !== id.toString()
                    )
                  )
                }}
                existsInList={
                  isCollections
                    ? selectedIds.filter(
                        (item) => item.id === product?.id.toString()
                      ).length > 0
                    : selectedIds.filter(
                        (item) =>
                          item.id === product?.variants?.[0]?.id.toString()
                      ).length > 0
                }
                isVariant={false}
                selectedIds={selectedIds}
                isCategory={isCollections}
              />
            ))}
          </ul>
        )}

        {searchResults?.length === 0 && searchTerm && !isLoading && (
          <Empty>
            <EmptyHeader>
              <EmptyDescription>
                No {isCollections ? "collections" : "products"} found
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
        {searchResults?.length === 0 &&
          !isLoading &&
          searchTerm?.length === 0 && (
            <Empty>
              <EmptyHeader>
                <EmptyDescription>
                  Search for a {isCollections ? "collection" : "product"}
                </EmptyDescription>
              </EmptyHeader>
            </Empty>
          )}
      </div>

      <SheetFooter className="border-t">
        {showPagination && (
          <Pagination>
            <PaginationContent>
              <PaginationItem>
                <PaginationPrevious
                  text=""
                  {...pageLink(currentPage - 1, !(currentPage - 1 >= 1))}
                />
              </PaginationItem>
              {currentPage - 1 > 0 && (
                <PaginationItem>
                  <PaginationLink {...pageLink(currentPage - 1)}>
                    {currentPage - 1}
                  </PaginationLink>
                </PaginationItem>
              )}
              <PaginationItem>
                <PaginationLink isActive {...pageLink(currentPage)}>
                  {currentPage}
                </PaginationLink>
              </PaginationItem>
              {!(currentPage + 1 > totalPages) && (
                <PaginationItem>
                  <PaginationLink {...pageLink(currentPage + 1)}>
                    {currentPage + 1}
                  </PaginationLink>
                </PaginationItem>
              )}
              {!(currentPage + 2 > totalPages) && (
                <PaginationItem>
                  <PaginationLink {...pageLink(currentPage + 2)}>
                    {currentPage + 2}
                  </PaginationLink>
                </PaginationItem>
              )}
              <PaginationItem>
                <PaginationNext
                  text=""
                  {...pageLink(currentPage + 1, currentPage + 1 > totalPages)}
                />
              </PaginationItem>
            </PaginationContent>
          </Pagination>
        )}
        <Button
          type="button"
          size="lg"
          onClick={() => props.sendIds(removeDuplicates(selectedIds))}
        >
          Add {isCollections ? "Collections" : "Products"}
        </Button>
        <Button
          type="button"
          variant="outline"
          size="lg"
          onClick={() => props.handleModalClose()}
        >
          Cancel
        </Button>
      </SheetFooter>
    </>
  )
}
