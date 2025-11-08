"use client";

import {
  Eye,
  Trash,
  ThumbsUp,
  ThumbsDown,
  MoreHorizontal
} from "lucide-react";
import { useState } from "react";

import {
  DropdownMenu,
  DropdownMenuItem,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { useConfirm } from "@/hooks/use-confirm";
import { FormModal } from "@/components/custom/form-modal";

import { useGetRoleChangeRequest } from "../../api/use-get-role-change-request";
import { RoleChangeRequestForm } from "../../components/role-change-request-form";
import { useDeleteRoleChangeRequest } from "../../api/use-delete-role-change-request";
import { useUpdateRoleChangeRequests } from "../../api/use-update-role-change-request";

type Props = {
  id: number;
}

export const Actions = ({
  id,
}: Props) => {
  const [DeleteConfirmDialog, deleteConfirm] = useConfirm(
    "Are you sure?",
    "You are about to delete this request."
  );
  const [ApproveConfirmDialog, ApproveConfirm] = useConfirm(
    "Are you sure?",
    "You are about to approve this request."
  );
  const [RejectConfirmDialog, RejectConfirm] = useConfirm(
    "Are you sure?",
    "You are about to reject this request."
  );
  const [open, setOpen] = useState(false);
  const deleteMutation = useDeleteRoleChangeRequest(id);
  const editMutation = useUpdateRoleChangeRequests();

  const roleChangeRequestQuery = useGetRoleChangeRequest(id);
  const isPending =
    roleChangeRequestQuery.isLoading ||
    deleteMutation.isPending;
  const roleChangeRequestData = roleChangeRequestQuery.data;

  const handleDelete = async () => {
    // call setTimeout the close the dropdown first before the confirmation.
    setTimeout(async () => {
      const ok = await deleteConfirm();

      if (ok) {
        deleteMutation.mutate({ id: String(id) });
      }
    }, 0);
  }

  const handleApproved = async () => {
    // call setTimeout the close the dropdown first before the confirmation.
    setTimeout(async () => {
      const ok = await ApproveConfirm();

      if (ok) {
        editMutation.mutate(
          {
            id: Number(id),
            status: "COMPLETED",
          },
        );
      }
    }, 0);
  }

  const handleRejected = async () => {
    // call setTimeout the close the dropdown first before the confirmation.
    setTimeout(async () => {
      const ok = await RejectConfirm();

      if (ok) {
        editMutation.mutate(
          {
            id: Number(id),
            status: "REJECTED",
          },
        );
      }
    }, 0);
  }

  const handleViewOnly = async () => {
    // call setTimeout the close the dropdown first before the confirmation.
    setTimeout(async () => {
      setOpen(true);
    }, 0);
  }

  return (
    <>
      <ApproveConfirmDialog />
      <RejectConfirmDialog />
      <DeleteConfirmDialog />
      <FormModal
        title={"UserViewProfile"}
        isOpen={open}
        onClose={() => setOpen(false)}
      >
        <RoleChangeRequestForm 
          id={id}
          role={roleChangeRequestData?.role}
          description={roleChangeRequestData?.role}
          readonly={true}
        />
      </FormModal>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="size-8 p-0">
            <MoreHorizontal className="size-4"/>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          {/* View */}
          <DropdownMenuItem
            disabled={isPending}
            onClick={handleViewOnly}
          >
            <Eye className="size-4 mr-2 text-success" />
            View
          </DropdownMenuItem>

          {/* Approved */}
          <DropdownMenuItem
            disabled={isPending}
            onClick={handleApproved}
          >
            <ThumbsUp className="size-4 mr-2 text-blue-600" />
            Approved
          </DropdownMenuItem>

          {/* Rejected */}
          <DropdownMenuItem
            disabled={isPending}
            onClick={handleRejected}
          >
            <ThumbsDown className="size-4 mr-2 text-destructive" />
            Rejected
          </DropdownMenuItem>

          {/* Delete */}
          <DropdownMenuSeparator/>
          <DropdownMenuItem
            disabled={isPending}
            onClick={handleDelete}
          >
            <Trash className="size-4 mr-2 text-destructive" />
            Delete
          </DropdownMenuItem>
 
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}