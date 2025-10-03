"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { insertIncidentSchema, type InsertIncident, type Incident } from "@/lib/schema"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { INCIDENT_SEVERITIES, INCIDENT_STATUSES } from "@/lib/constants"

interface IncidentFormProps {
  incident?: Incident | null
  onSubmit: (data: InsertIncident) => void
  isLoading: boolean
}

const incidentCategories = [
  "Malware",
  "Unauthorized Access",
  "Data Breach",
  "Phishing",
  "System Compromise",
  "Policy Violation",
  "Hardware Failure",
  "Network Outage",
  "Other",
]

export function IncidentForm({ incident, onSubmit, isLoading }: IncidentFormProps) {
  const form = useForm<InsertIncident>({
    resolver: zodResolver(insertIncidentSchema),
    defaultValues: {
      title: incident?.title || "",
      description: incident?.description || "",
      severity: incident?.severity || "medium",
      category: incident?.category || "",
      status: incident?.status || "reported",
      assignedTo: incident?.assignedTo || "",
      affectedAssets: incident?.affectedAssets || null,
      relatedRisks: incident?.relatedRisks || null,
      resolutionNotes: incident?.resolutionNotes || "",
      resolvedAt: incident?.resolvedAt || null,
    },
  })

  const handleSubmit = (data: InsertIncident) => {
    onSubmit(data)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4" data-testid="incident-form">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Incident Title *</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Brief description of the incident" data-testid="input-incident-title" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="severity"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Severity *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-incident-severity">
                      <SelectValue placeholder="Select severity" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.values(INCIDENT_SEVERITIES).map((severity) => (
                      <SelectItem key={severity} value={severity}>
                        {severity.charAt(0).toUpperCase() + severity.slice(1)}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category *</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-incident-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {incidentCategories.map((category) => (
                      <SelectItem key={category} value={category.toLowerCase().replace(/\s+/g, "-")}>
                        {category}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        {incident && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="status"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Status</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-incident-status">
                        <SelectValue placeholder="Select status" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {Object.values(INCIDENT_STATUSES).map((status) => (
                        <SelectItem key={status} value={status}>
                          {status.charAt(0).toUpperCase() + status.slice(1)}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="assignedTo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Assigned To</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      placeholder="Person handling this incident"
                      data-testid="input-incident-assigned"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        )}

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description *</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  placeholder="Detailed description of the incident, including timeline and impact..."
                  rows={4}
                  data-testid="textarea-incident-description"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        {incident && incident.status !== "reported" && (
          <FormField
            control={form.control}
            name="resolutionNotes"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Resolution Notes</FormLabel>
                <FormControl>
                  <Textarea
                    {...field}
                    placeholder="Document investigation findings and resolution steps..."
                    rows={3}
                    data-testid="textarea-resolution-notes"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}

        <div className="flex justify-end space-x-2 pt-4">
          <Button type="submit" disabled={isLoading} data-testid="button-submit-incident">
            {isLoading ? "Saving..." : incident ? "Update Incident" : "Report Incident"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
