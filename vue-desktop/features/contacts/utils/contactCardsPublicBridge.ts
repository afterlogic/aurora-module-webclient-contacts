import { ref } from 'vue'

import { queryClient } from '@/api-client'
import type { ContactCardsContext } from '@/commons/composables/useContactCards'
import { prefetchContactsByEmails } from '@/commons/composables/useContactCards'

let globalContactCards: ContactCardsContext | null = null

const registeredEmails = ref<string[]>([])

const elementAbortControllers = new WeakMap<HTMLElement, AbortController>()

export function setGlobalContactCards(context: ContactCardsContext): void {
  globalContactCards = context
}

export function getGlobalContactCards(): ContactCardsContext | null {
  return globalContactCards
}

export function registerContactCardEmails(emails: string[]): void {
  const normalized = emails.filter((email) => email.trim() !== '')

  if (normalized.length === 0) {
    return
  }

  registeredEmails.value = [...new Set([...registeredEmails.value, ...normalized])]
  globalContactCards?.setEmails(registeredEmails.value)
}

function clearElementDecoration(element: HTMLElement): void {
  const controller = elementAbortControllers.get(element)

  if (controller) {
    controller.abort()
    elementAbortControllers.delete(element)
  }

  const next = element.nextElementSibling

  if (next instanceof HTMLElement && next.classList.contains('add_contact')) {
    next.remove()
  }

  element.classList.remove('found')
  element.parentElement?.classList.remove('found_contact')
}

function bindElementDecoration(
  element: HTMLElement,
  email: string,
  contact: import('@/commons/types/contact').ContactCardInfo | null,
  context: ContactCardsContext,
): void {
  clearElementDecoration(element)

  const controller = new AbortController()
  elementAbortControllers.set(element, controller)
  const { signal } = controller

  if (contact === null) {
    const addButton = document.createElement('span')
    addButton.className = 'add_contact'
    addButton.title = ''
    element.insertAdjacentElement('afterend', addButton)
    addButton.addEventListener(
      'click',
      (event) => {
        event.stopPropagation()
        void context.openCreateContact(element.getAttribute('data-name') ?? '', email)
      },
      { signal },
    )
    return
  }

  element.classList.add('found')
  element.parentElement?.classList.add('found_contact')
  element.addEventListener('mouseenter', () => context.showCard(email, element), { signal })
  element.addEventListener('mouseleave', () => context.hideCard(), { signal })
}

export async function applyContactCardsToElements(elements: Element[]): Promise<void> {
  const context = globalContactCards

  if (!context?.enabled.value) {
    return
  }

  const htmlElements = elements.filter((element): element is HTMLElement => element instanceof HTMLElement)

  if (htmlElements.length === 0) {
    return
  }

  const emails = [
    ...new Set(
      htmlElements
        .map((element) => element.getAttribute('data-email') ?? '')
        .filter((email) => email.trim() !== ''),
    ),
  ].slice(0, 100)

  if (emails.length === 0) {
    return
  }

  registerContactCardEmails(emails)
  await prefetchContactsByEmails(queryClient, registeredEmails.value)

  for (const element of htmlElements) {
    const email = element.getAttribute('data-email') ?? ''

    if (email === '') {
      continue
    }

    const contact = context.getContact(email)

    if (contact === undefined) {
      continue
    }

    bindElementDecoration(element, email, contact, context)
  }
}
