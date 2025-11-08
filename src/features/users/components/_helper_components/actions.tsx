"use client";

import {
  Eye,
  Edit,
  Trash,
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
import { FormSystemRoleEnum } from "@/constants/system-roles";
import { FormModal } from "@/components/custom/form-modal";

import { useDeleteUser } from "../../api/use-delete-user";
import { UserSettingsAndProfileForm } from "../../components/user-settings-and-profile-form";

type Props = {
  id: string;
  isAdmin?: boolean;
  isSuperAdmin?: boolean;
}

export const Actions = ({
  id,
  isAdmin = false,
  isSuperAdmin = false,
}: Props) => {
  const [ConfirmDialog, confirm] = useConfirm(
    "Are you sure?",
    "You are about to delete this user."
  )
  const [open, setOpen] = useState(false);
  const [systemRoles, setSystemRoles] = useState(FormSystemRoleEnum.VIEW_ONLY);
  const deleteMutation = useDeleteUser(id);

  const handleDelete = async () => {
    // call setTimeout the close the dropdown first before the confirmation.
    setTimeout(async () => {
      const ok = await confirm();

      if (ok) {
        deleteMutation.mutate({ id });
      }
    }, 0);
  }

  const handleEdit = async () => {
    // call setTimeout the close the dropdown first before the confirmation.
    setTimeout(async () => {
      setSystemRoles(FormSystemRoleEnum.EDITOR);
      setOpen(true);
    }, 0);
  }

  const handleViewOnly = async () => {
    // call setTimeout the close the dropdown first before the confirmation.
    setTimeout(async () => {
      setSystemRoles(FormSystemRoleEnum.VIEW_ONLY);
      setOpen(true);
    }, 0);
  }

  return (
    <>
      <ConfirmDialog />
      <FormModal
        title={"UserViewProfile"}
        isOpen={open}
        onClose={() => setOpen(false)}
      >
        <UserSettingsAndProfileForm 
          userId={id}
          isFormModal={true}
          systemRoles={systemRoles}
        />
      </FormModal>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" className="size-8 p-0">
            <MoreHorizontal className="size-4"/>
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">

          <DropdownMenuItem
            disabled={deleteMutation.isPending}
            onClick={handleViewOnly}
          >
            <Eye className="size-4 mr-2 text-success" />
            View
          </DropdownMenuItem>

          { (isAdmin || isSuperAdmin) &&
            <DropdownMenuItem
              disabled={deleteMutation.isPending}
              onClick={handleEdit}
            >
              <Edit className="size-4 mr-2 text-warning" />
              Edit
            </DropdownMenuItem>
          }
          { isSuperAdmin &&
            <>
              <DropdownMenuSeparator/>
              <DropdownMenuItem
                disabled={deleteMutation.isPending}
                onClick={handleDelete}
              >
                <Trash className="size-4 mr-2 text-destructive" />
                Delete
              </DropdownMenuItem>
            </>
          }
        </DropdownMenuContent>
      </DropdownMenu>
    </>
  )
}