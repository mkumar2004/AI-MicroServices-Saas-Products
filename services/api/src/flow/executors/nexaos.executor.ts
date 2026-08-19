import axios                from "axios"
import { resolveVariables } from "../resolver"

const SERVICES: Record<string, string> = {
  crm:   "http://localhost:4003",
  store: "http://localhost:4002",
  desk:  "http://localhost:4005",
  books: "http://localhost:4006",
  hr:    "http://localhost:4007",
}

export const executeNexaOSNode = async (
  nodeData:    any,
  context:     Record<string, any>,
  authToken?:  string
): Promise<Record<string, any>> => {

  const nodeType = nodeData.nodeType as string
  const headers  = authToken
    ? { Authorization: `Bearer ${authToken}`, "Content-Type": "application/json" }
    : { "Content-Type": "application/json" }

  switch (nodeType) {

    case "create_contact": {
      const data = {
        firstName: resolveVariables(nodeData.firstName || "", context),
        lastName:  resolveVariables(nodeData.lastName  || "", context),
        email:     resolveVariables(nodeData.email     || "", context),
        phone:     resolveVariables(nodeData.phone     || "", context),
        company:   resolveVariables(nodeData.company   || "", context),
        status:    nodeData.status || "lead",
      }

      const res = await axios.post(
        `${SERVICES.crm}/api/crm/contacts`,
        data,
        { headers }
      )

      return {
        contact_created: true,
        contact_id:      res.data.data?.id,
        contact_email:   data.email,
        _lastNode:       nodeData.label,
      }
    }

    case "create_order": {
      const data = {
        items:    resolveVariables(nodeData.items    || [], context),
        customer: resolveVariables(nodeData.customer || {}, context),
        total:    resolveVariables(nodeData.total    || 0,  context),
      }

      const res = await axios.post(
        `${SERVICES.store}/api/store/orders`,
        data,
        { headers }
      )

      return {
        order_created: true,
        order_id:      res.data.data?.id,
        order_number:  res.data.data?.orderNumber,
        _lastNode:     nodeData.label,
      }
    }

    case "create_ticket": {
      const data = {
        title:         resolveVariables(nodeData.title        || "", context),
        description:   resolveVariables(nodeData.description  || "", context),
        priority:      nodeData.priority || "medium",
        customerEmail: resolveVariables(nodeData.customerEmail|| "", context),
      }

      const res = await axios.post(
        `${SERVICES.desk}/api/desk/tickets`,
        data,
        { headers }
      )

      return {
        ticket_created: true,
        ticket_id:      res.data.data?.id,
        ticket_number:  res.data.data?.ticketNumber,
        _lastNode:      nodeData.label,
      }
    }

    case "create_invoice": {
      const data = {
        clientName:  resolveVariables(nodeData.clientName  || "", context),
        clientEmail: resolveVariables(nodeData.clientEmail || "", context),
        items:       resolveVariables(nodeData.items       || [], context),
        taxRate:     nodeData.taxRate || 0,
      }

      const res = await axios.post(
        `${SERVICES.books}/api/books/invoices`,
        data,
        { headers }
      )

      return {
        invoice_created: true,
        invoice_id:      res.data.data?.id,
        invoice_number:  res.data.data?.invoiceNumber,
        invoice_total:   res.data.data?.total,
        _lastNode:       nodeData.label,
      }
    }

    default:
      throw new Error(`NexaOS: Unknown node type: ${nodeType}`)
  }
}