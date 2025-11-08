"use client"

import * as z from "zod";
import { useRouter } from "next/navigation";
import { InferSelectModel } from "drizzle-orm";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  InputGroup,
  InputGroupAddon,
  InputGroupText,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { userRoleChangeRequests } from "@/db/schema/users";

import { RequestRoleChangeSchema } from "../schema";
import { useNewRoleChangeRequest } from "../api/use-new-role-change-request";

type DBRequestUserRole = InferSelectModel<typeof userRoleChangeRequests>;

interface RoleChangeRequestFormProps {
  id?: number;
  userId?: string;
  role?: DBRequestUserRole["role"];
  description?: string;
  onClose?: () => void;
  readonly?: boolean;
}

export function RoleChangeRequestForm({
  id,
  userId,
  role,
  description,
  onClose,
  readonly = false,
}: RoleChangeRequestFormProps) {
  const router = useRouter();
  const appliedRoles = [
    { label: "Rider", value: "DELIVERY_RIDER" },
    { label: "Store Owner", value: "STORE_OWNER" },
    { label: "Store Manager", value: "STORE_MANAGER" },
  ] as const

  const form = useForm<z.infer<typeof RequestRoleChangeSchema>>({
    resolver: zodResolver(RequestRoleChangeSchema),
    defaultValues: {
      id:                 id || undefined,
      userId:             userId || "",
      description:        description || "",
      role:               role,
    }
  });
  const selectedRole = form.watch("role");
  const roleDisplay =
    selectedRole === "DELIVERY_RIDER"
      ? "a Rider"
      : selectedRole === "STORE_OWNER"
      ? "an online Store Owner"
      : selectedRole === "STORE_MANAGER"
      ? "an online Store Manager"
      : "a Role";
  
  const newRoleChangeRequestMutation = useNewRoleChangeRequest();

  const onSubmit = (values: z.input<typeof RequestRoleChangeSchema>) => {
    newRoleChangeRequestMutation.mutate(
      values,
      {
        onSuccess(data) {
          if ('success' in data) {
            router.refresh();
            if (onClose) onClose();
          }
          else {
            console.log("Success: ", data.error)
          }
        },

        onError(error) {
          console.log(error.message)
        },
      }
    );
  }

  return (
    <Card className="w-full min-w-sm max-w-2xl mx-auto shadow-2xl border rounded-2xl">
      <CardHeader>
        <CardTitle>Do you want to became {roleDisplay}?</CardTitle>
        <CardDescription>
          Apply now by sending this request.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="role-change-request-form"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup>
            {/* userId (hidden) */}
            <Controller
              name="userId"
              control={form.control}
              render={({ field }) => (
                <Input
                  {...field}
                  id="role-change-request-form-userId"
                  hidden
                />
              )}
            />

            {/* role select */}
            <Controller
              name="role"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field orientation="responsive" data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="role-change-request-form-role-label">
                    Applying as:
                  </FieldLabel>
                  <Select
                    name={field.name}
                    value={field.value}
                    onValueChange={field.onChange}
                    disabled={readonly}
                  >
                    <SelectTrigger
                      id="role-change-request-form-role-select"
                      aria-invalid={fieldState.invalid}
                      className="min-w-[120px]"
                    >
                      <SelectValue placeholder="Select" />
                    </SelectTrigger>
                    <SelectContent position="item-aligned">
                      {appliedRoles.map((appliedRole) => (
                        <SelectItem key={appliedRole.value} value={appliedRole.value}>
                          {appliedRole.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
              )}
            />

            {/* role description */}
            <Controller
              name="description"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="role-change-request-form-description">
                    Description
                  </FieldLabel>
                  <InputGroup className="w-full">
                    <InputGroupTextarea
                      {...field}
                      value={field.value ?? ""}
                      id="role-change-request-form-description"
                      placeholder="Describe the nature of your request."
                      rows={6}
                      className="min-h-24 resize-none"
                      aria-invalid={fieldState.invalid}
                      readOnly={readonly}
                    />
                    <InputGroupAddon align="block-end">
                      <InputGroupText className="tabular-nums" hidden={readonly}>
                        {(field.value ?? "").length}/400 characters
                      </InputGroupText>
                    </InputGroupAddon>
                  </InputGroup>
                  <FieldDescription>
                    Include necessary information like plate number, store address and etc.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button hidden={readonly} type="button" variant="outline" onClick={() => form.reset()}>
            Reset
          </Button>
          <Button hidden={readonly} type="submit" form="role-change-request-form">
            Submit
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}