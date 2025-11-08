"use client";

import * as z from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import {
  users,
  UserStatusDB
} from "@/db/schema/users";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { InferSelectModel } from "drizzle-orm";
import { useConfirm } from "@/hooks/use-confirm";

import { useChangeUserStatus } from "../../api/use-change-user_status";

type DBUser = InferSelectModel<typeof users>;

const formSchema = z.object({
  id:     z.string(),
  status:   z.enum([
            UserStatusDB.ACTIVE,
            UserStatusDB.INACTIVE,
            UserStatusDB.PENDING,
            UserStatusDB.SUSPENDED,
          ]),
})

type Props = {
  id: string;
  isAdmin?: boolean;
  status: DBUser["status"],
}

export const SelectUserStatus = ({
  id,
  isAdmin = false,
  status,
}: Props) => {
  const [ConfirmDialog, confirm] = useConfirm(
    "Are you sure?",
    "You are about to update the user status."
  )
  const editMutation = useChangeUserStatus();
  const isPending = editMutation.isPending;

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      id:     id,
      status: status,
    }
  });
  
  const variantMap: Record<string, "success" | "destructive" | "warning" | "outline"> = {
    ACTIVE:     "success",
    PENDING:    "warning",
    SUSPENDED:  "destructive",
    INACTIVE:   "outline",
  };

  const badgeVariant = variantMap[status] ?? "outline";

  const onChange = async (values: z.infer<typeof formSchema>) => {
    // call setTimeout the close the dropdown or other modals first before the confirmation.
    setTimeout(async () => {
      const ok = await confirm();
      if (ok) {
        editMutation.mutate(
          values,
          {
            onError:() => {
              form.reset({ id, status })
            },
          }
        )
      }
      else {
        form.reset({ id, status })
      }
    }, 0);
  }

  if (!isAdmin) {
    return (
      <div className="flex items-center justify-center">
        <Badge
          variant={badgeVariant}
          className="text-xs px-2 py-1 font-semibold"
        >
          {status}
        </Badge>
      </div>
    )
  }

  return (
    <div className="w-full flex justify-center">
      <ConfirmDialog />
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onChange)}>
          <FormField
            control={form.control}
            name="status"
            render={({ field }) => (
              <FormItem className="text-xs">
                <Select
                  disabled={isPending}
                  value={field.value}
                  onValueChange={(value) => {
                    field.onChange(value);
                    form.handleSubmit(onChange)();
                  }}
                >
                  <FormControl>
                    <SelectTrigger
                      size="sm"
                      className={cn(
                        `text-xs px-2 font-semibold`,
                        (field.value === UserStatusDB.ACTIVE) && "text-success",
                        (field.value === UserStatusDB.INACTIVE) && "text-outline",
                        (field.value === UserStatusDB.PENDING) && "text-warning",
                        (field.value === UserStatusDB.SUSPENDED) && "text-destructive",
                      )}
                    >
                      <SelectValue placeholder="Select a role" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    <SelectItem
                      className="text-xs px-2"
                      value={UserStatusDB.ACTIVE}
                    >
                      ACTIVE
                    </SelectItem>
                    <SelectItem
                      className="text-xs px-2"
                      value={UserStatusDB.INACTIVE}
                    >
                      INACTIVE
                    </SelectItem>
                    <SelectItem
                      className="text-xs px-2"
                      value={UserStatusDB.PENDING}>
                      PENDING
                    </SelectItem>
                    <SelectItem
                      className="text-xs px-2"
                      value={UserStatusDB.SUSPENDED}
                    >
                      SUSPENDED
                    </SelectItem>
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
        </form>
      </Form>
    </div>
  )
}