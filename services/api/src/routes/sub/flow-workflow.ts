// import { Router, Response } from "express"
// import { adminDb }          from "../../config/firebase"
// import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"
// import { executeWorkflow }  from "../../flow/engine"

// const router = Router()

// // ─── GET ALL WORKFLOWS ─────────────────────
// router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
//   try {
//     const snapshot = await adminDb
//       .collection("workflows")
//       .where("orgId", "==", req.user!.orgId)
//       .orderBy("createdAt", "desc")
//       .get()

//     const workflows = snapshot.docs.map((doc) => ({
//       id: doc.id,
//       ...doc.data(),
//     }))

//     res.json({ success: true, data: workflows })
//   } catch (error: any) {
//     res.status(500).json({ success: false, error: error.message })
//   }
// })

// // ─── GET SINGLE WORKFLOW ───────────────────
// router.get("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
//   try {
//     const doc = await adminDb
//       .collection("workflows")
//       .doc(req.params.id)
//       .get()

//     if (!doc.exists) {
//       res.status(404).json({ success: false, error: "Workflow not found" })
//       return
//     }

//     res.json({ success: true, data: { id: doc.id, ...doc.data() } })
//   } catch (error: any) {
//     res.status(500).json({ success: false, error: error.message })
//   }
// })

// // ─── CREATE WORKFLOW ───────────────────────
// router.post("/", verifyToken, async (req: AuthRequest, res: Response) => {
//   try {
//     const {
//       name,
//       description,
//       trigger,
//       actions,
//       stopOnError,
//     } = req.body

//     if (!name || !trigger || !actions) {
//       res.status(400).json({
//         success: false,
//         error:   "name, trigger and actions are required",
//       })
//       return
//     }

//     const ref      = adminDb.collection("workflows").doc()
//     const workflow = {
//       id:          ref.id,
//       name,
//       description: description  || "",
//       trigger,
//       actions,
//       stopOnError: stopOnError  || false,
//       enabled:     true,
//       runCount:    0,
//       lastRunAt:   null,
//       orgId:       req.user!.orgId,
//       createdBy:   req.user!.uid,
//       createdAt:   new Date().toISOString(),
//       updatedAt:   new Date().toISOString(),
//     }

//     await ref.set(workflow)
//     res.status(201).json({ success: true, data: workflow })
//   } catch (error: any) {
//     res.status(500).json({ success: false, error: error.message })
//   }
// })

// // ─── TOGGLE WORKFLOW ───────────────────────
// router.put("/:id/toggle", verifyToken, async (req: AuthRequest, res: Response) => {
//   try {
//     const ref = adminDb.collection("workflows").doc(req.params.id)
//     const doc = await ref.get()

//     if (!doc.exists) {
//       res.status(404).json({ success: false, error: "Workflow not found" })
//       return
//     }

//     const current = doc.data()!.enabled
//     await ref.update({
//       enabled:   !current,
//       updatedAt: new Date().toISOString(),
//     })

//     res.json({
//       success: true,
//       message: `Workflow ${!current ? "enabled" : "disabled"}`,
//       enabled: !current,
//     })
//   } catch (error: any) {
//     res.status(500).json({ success: false, error: error.message })
//   }
// })

// // ─── RUN WORKFLOW MANUALLY ─────────────────
// // router.post("/:id/run", verifyToken, async (req: AuthRequest, res: Response) => {
// //   try {
// //     await executeWorkflow(req.params.id, {
// //       ...req.body,
// //       triggeredBy: "manual",
// //       triggeredAt: new Date().toISOString(),
// //     })

// //     res.json({ success: true, message: "Workflow executed" })
// //   } catch (error: any) {
// //     res.status(500).json({ success: false, error: error.message })
// //   }
// // })

// // ─── DELETE WORKFLOW ───────────────────────
// router.delete("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
//   try {
//     await adminDb.collection("workflows").doc(req.params.id).delete()
//     res.json({ success: true, message: "Workflow deleted" })
//   } catch (error: any) {
//     res.status(500).json({ success: false, error: error.message })
//   }
// })

// // ─── RUN WORKFLOW MANUALLY ─────────────────
// router.post("/:id/run", verifyToken, async (req: AuthRequest, res: Response) => {
//   try {
//     const authHeader = req.headers.authorization || ""
//     const token      = authHeader.split("Bearer ")[1] || ""

//     // Run async — don't wait
//     executeWorkflow(req.params.id, {
//       ...req.body,
//       triggeredBy: "manual",
//       triggeredAt: new Date().toISOString(),
//       userId:      req.user!.uid,
//       orgId:       req.user!.orgId,
//     }, token)

//     res.json({ success: true, message: "Workflow started" })
//   } catch (error: any) {
//     res.status(500).json({ success: false, error: error.message })
//   }
// })

// // // ─── UPDATE WORKFLOW ───────────────────────
// // router.put("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
// //   try {
// //     const ref = adminDb.collection("workflows").doc(req.params.id)
// //     const doc = await ref.get()

// //     if (!doc.exists) {
// //       res.status(404).json({ success: false, error: "Workflow not found" })
// //       return
// //     }

// //     await ref.update({
// //       ...req.body,
// //       updatedAt: new Date().toISOString(),
// //     })

// //     res.json({ success: true, message: "Workflow updated", data: { id: req.params.id } })
// //   } catch (error: any) {
// //     res.status(500).json({ success: false, error: error.message })
// //   }
// // })
// // ─── UPDATE WORKFLOW ───────────────────────
// router.put("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
//   try {
//     const ref = adminDb.collection("workflows").doc(req.params.id)
//     const doc = await ref.get()

//     if (!doc.exists) {
//       // If not found, create it
//       await ref.set({
//         ...req.body,
//         id:        req.params.id,
//         orgId:     req.user!.orgId,
//         createdBy: req.user!.uid,
//         createdAt: new Date().toISOString(),
//         updatedAt: new Date().toISOString(),
//         runCount:  0,
//         enabled:   true,
//       })
//     } else {
//       await ref.update({
//         ...req.body,
//         updatedAt: new Date().toISOString(),
//       })
//     }

//     console.log("✅ Workflow saved with canvas:", {
//       nodes: req.body.canvas?.nodes?.length || 0,
//       edges: req.body.canvas?.edges?.length || 0,
//     })

//     res.json({
//       success: true,
//       message: "Workflow updated",
//       data:    { id: req.params.id },
//     })
//   } catch (error: any) {
//     console.error("PUT error:", error.message)
//     res.status(500).json({ success: false, error: error.message })
//   }
// })

// // ─── RUN WORKFLOW ──────────────────────────
// router.post("/:id/run", verifyToken, async (req: AuthRequest, res: Response) => {
//   try {
//     const token = req.headers.authorization?.split("Bearer ")[1] || ""

//     const triggerData = {
//       ...req.body,
//       triggeredBy: "manual",
//       triggeredAt: new Date().toISOString(),
//       userId:      req.user!.uid,
//       orgId:       req.user!.orgId,
//       // Test data for {{trigger.name}} etc
//       name:        req.body.name        || "Test User",
//       email:       req.body.email       || req.user!.email,
//       message:     req.body.message     || "Hello from NexaFlow!",
//     }

//     console.log("▶️ Run triggered:", req.params.id)
//     console.log("📦 Trigger data:", triggerData)

//     executeWorkflow(req.params.id, triggerData, token)

//     res.json({
//       success: true,
//       message: "Workflow started",
//       data:    { workflowId: req.params.id, triggerData }
//     })
//   } catch (error: any) {
//     res.status(500).json({ success: false, error: error.message })
//   }
// })
// export default router
import { Router, Response } from "express"
import { adminDb }          from "../../config/firebase"
import { AuthRequest, verifyToken } from "../../middleware/auth.middleware"
import { executeWorkflow }  from "../../flow/engine"

const router = Router()

// ─── GET ALL ───────────────────────────────
router.get("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const snapshot = await adminDb
      .collection("workflows")
      .where("orgId", "==", req.user!.orgId)
      .orderBy("createdAt", "desc")
      .get()

    const workflows = snapshot.docs.map((doc) => ({
      id: doc.id, ...doc.data(),
    }))

    res.json({ success: true, data: workflows })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── GET ONE ───────────────────────────────
router.get("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const doc = await adminDb.collection("workflows").doc(req.params.id).get()
    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Not found" })
      return
    }
    res.json({ success: true, data: { id: doc.id, ...doc.data() } })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── CREATE ────────────────────────────────
router.post("/", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const ref = adminDb.collection("workflows").doc()

    const workflow = {
      id:          ref.id,
      name:        req.body.name        || "Untitled",
      description: req.body.description || "",
      trigger:     req.body.trigger     || { type: "manual" },
      actions:     req.body.actions     || [],
      canvas:      req.body.canvas      || { nodes: [], edges: [] },
      stopOnError: req.body.stopOnError || false,
      enabled:     true,
      runCount:    0,
      lastRunAt:   null,
      orgId:       req.user!.orgId || "default",
      createdBy:   req.user!.uid,
      createdAt:   new Date().toISOString(),
      updatedAt:   new Date().toISOString(),
    }

    console.log("📝 Creating workflow:", workflow.name)
    console.log("📊 Canvas:", {
      nodes: workflow.canvas.nodes?.length || 0,
      edges: workflow.canvas.edges?.length || 0,
    })

    await ref.set(workflow)
    res.status(201).json({ success: true, data: workflow })
  } catch (error: any) {
    console.error("Create error:", error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── UPDATE ────────────────────────────────
router.put("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const ref = adminDb.collection("workflows").doc(req.params.id)
    const doc = await ref.get()

    const updateData = {
      name:        req.body.name        || "Untitled",
      description: req.body.description || "",
      trigger:     req.body.trigger     || { type: "manual" },
      actions:     req.body.actions     || [],
      canvas:      req.body.canvas      || { nodes: [], edges: [] },
      stopOnError: req.body.stopOnError || false,
      enabled:     req.body.enabled     !== undefined ? req.body.enabled : true,
      updatedAt:   new Date().toISOString(),
    }

    console.log("✏️ Updating workflow:", req.params.id)
    console.log("📊 Canvas:", {
      nodes: updateData.canvas.nodes?.length || 0,
      edges: updateData.canvas.edges?.length || 0,
    })

    if (!doc.exists) {
      await ref.set({
        ...updateData,
        id:        req.params.id,
        orgId:     req.user!.orgId || "default",
        createdBy: req.user!.uid,
        createdAt: new Date().toISOString(),
        runCount:  0,
        lastRunAt: null,
      })
    } else {
      await ref.update(updateData)
    }

    res.json({ success: true, data: { id: req.params.id } })
  } catch (error: any) {
    console.error("Update error:", error)
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── TOGGLE ────────────────────────────────
router.put("/:id/toggle", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const ref = adminDb.collection("workflows").doc(req.params.id)
    const doc = await ref.get()
    if (!doc.exists) {
      res.status(404).json({ success: false, error: "Not found" })
      return
    }
    const current = doc.data()!.enabled
    await ref.update({ enabled: !current, updatedAt: new Date().toISOString() })
    res.json({ success: true, message: `Workflow ${!current ? "enabled" : "disabled"}`, enabled: !current })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// // ─── RUN ───────────────────────────────────
// router.post("/:id/run", verifyToken, async (req: AuthRequest, res: Response) => {
//   try {
//     const token = req.headers.authorization?.split("Bearer ")[1] || ""

//     const triggerData = {
//       ...req.body,
//       triggeredBy: "manual",
//       triggeredAt: new Date().toISOString(),
//       userId:      req.user!.uid,
//       orgId:       req.user!.orgId || "default",
//     }

//     console.log("▶️ Running workflow:", req.params.id)
//     console.log("📦 Trigger data:", JSON.stringify(triggerData))

//     executeWorkflow(req.params.id, triggerData, token)

//     res.json({ success: true, message: "Workflow started" })
//   } catch (error: any) {
//     res.status(500).json({ success: false, error: error.message })
//   }
// })
// ─── RUN WORKFLOW ──────────────────────────
router.post("/:id/run", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    const token = req.headers.authorization?.split("Bearer ")[1] || ""

    const triggerData = {
      ...req.body,
      triggeredBy: "manual",
      triggeredAt: new Date().toISOString(),
      userId:      req.user!.uid,
      orgId:       req.user!.orgId || "default",
    }

    console.log("▶️ Run triggered:", req.params.id)

    try {
      // Try BullMQ queue first
      const { addWorkflowJob } = await import("../../flow/queue")
      const job = await addWorkflowJob(req.params.id, triggerData, token)

      res.json({
        success: true,
        message: "Workflow queued",
        data:    { jobId: job.id, mode: "queue" },
      })
    } catch (queueErr: any) {
      // Fallback to direct execution if Redis not available
      console.warn("Queue unavailable, running directly:", queueErr.message)
      const { executeWorkflow } = await import("../../flow/engine")
      executeWorkflow(req.params.id, triggerData, token)

      res.json({
        success: true,
        message: "Workflow started (direct)",
        data:    { mode: "direct" },
      })
    }
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

// ─── DELETE ────────────────────────────────
router.delete("/:id", verifyToken, async (req: AuthRequest, res: Response) => {
  try {
    await adminDb.collection("workflows").doc(req.params.id).delete()
    res.json({ success: true, message: "Deleted" })
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message })
  }
})

export default router