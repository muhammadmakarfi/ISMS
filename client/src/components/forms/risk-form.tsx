"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { insertRiskSchema, type InsertRisk, type Risk } from "@/lib/schema"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { RISK_STATUSES } from "@/lib/constants"

interface RiskFormProps {
  risk?: Risk | null
  onSubmit: (data: InsertRisk) => void
  isLoading: boolean
}

const likelihoodLevels = [
  { value: 1, label: "1 - Very Low" },
  { value: 2, label: "2 - Low" },
  { value: 3, label: "3 - Medium" },
  { value: 4, label: "4 - High" },
  { value: 5, label: "5 - Very High" },
]

const impactLevels = [
  { value: 1, label: "1 - Very Low" },
  { value: 2, label: "2 - Low" },
  { value: 3, label: "3 - Medium" },
  { value: 4, label: "4 - High" },
  { value: 5, label: "5 - Very High" },
]

export function RiskForm({ risk, onSubmit, isLoading }: RiskFormProps) {
  const form = useForm<InsertRisk>({
    resolver: zodResolver(insertRiskSchema),
    defaultValues: {
      title: risk?.title || "",
      description: risk?.description || "",
      category: risk?.category || "",
      likelihood: risk?.likelihood || 1,
      impact: risk?.impact || 1,
      status: risk?.status || "open",
      owner: risk?.owner || "",
      mitigationPlan: risk?.mitigationPlan || "",
      controls: risk?.controls || "",
      reviewDate: risk?.reviewDate || null,
      affectedAssets: risk?.affectedAssets || null,
    },
  })

  const handleSubmit = (data: InsertRisk) => {
    onSubmit(data)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4" data-testid="risk-form">
        <FormField
          control={form.control}
          name="title"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Risk Title *</FormLabel>
              <FormControl>
                <Input {...field} placeholder="Enter risk title" data-testid="input-risk-title" />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="description"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Description *</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  placeholder="Describe the risk in detail..."
                  rows={3}
                  data-testid="textarea-risk-description"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <FormField
            control={form.control}
            name="category"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Category *</FormLabel>
                <FormControl>
                  <Input
                    {...field}
                    placeholder="Security, Operational, Financial, etc."
                    data-testid="input-risk-category"
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <FormField
            control={form.control}
            name="owner"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Risk Owner *</FormLabel>
                <FormControl>
                  <Input {...field} placeholder="Department or person responsible" data-testid="input-risk-owner" />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <FormField
            control={form.control}
            name="likelihood"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Likelihood *</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(Number.parseInt(value))}
                  value={field.value?.toString()}
                >
                  <FormControl>
                    <SelectTrigger data-testid="select-risk-likelihood">
                      <SelectValue placeholder="Select likelihood" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {likelihoodLevels.map((level) => (
                      <SelectItem key={level.value} value={level.value.toString()}>
                        {level.label}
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
            name="impact"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Impact *</FormLabel>
                <Select
                  onValueChange={(value) => field.onChange(Number.parseInt(value))}
                  value={field.value?.toString()}
                >
                  <FormControl>
                    <SelectTrigger data-testid="select-risk-impact">
                      <SelectValue placeholder="Select impact" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {impactLevels.map((level) => (
                      <SelectItem key={level.value} value={level.value.toString()}>
                        {level.label}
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
            name="status"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Status</FormLabel>
                <Select onValueChange={field.onChange} value={field.value}>
                  <FormControl>
                    <SelectTrigger data-testid="select-risk-status">
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {Object.values(RISK_STATUSES).map((status) => (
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
        </div>

        <FormField
          control={form.control}
          name="mitigationPlan"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Mitigation Plan</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  placeholder="Describe how this risk will be mitigated..."
                  rows={3}
                  data-testid="textarea-mitigation-plan"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <FormField
          control={form.control}
          name="controls"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Existing Controls</FormLabel>
              <FormControl>
                <Textarea
                  {...field}
                  placeholder="List existing controls that address this risk..."
                  rows={2}
                  data-testid="textarea-risk-controls"
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <div className="flex justify-end space-x-2 pt-4">
          <Button type="submit" disabled={isLoading} data-testid="button-submit-risk">
            {isLoading ? "Saving..." : risk ? "Update Risk" : "Create Risk"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
