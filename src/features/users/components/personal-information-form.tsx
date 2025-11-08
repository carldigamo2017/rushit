"use client"

import * as z from "zod";
import { useState } from "react";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { zodResolver } from "@hookform/resolvers/zod";

import { useGetCurrentUser } from "@/features/authentication/api/use-get-current-user";
import { SingleImageUploaderWithPreview } from "@/features/fileManager/components/single-image-uploader-with-preview";

import { cn } from "@/lib/utils";
import {
  CardDescription,
  CardTitle,
} from '@/components/ui/card';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { UserRoleDB } from "@/db/schema/users";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { FormSystemRoleEnum } from "@/constants/system-roles";
import { FormError } from "@/components/custom/form-error";
// import { DatePicker } from "@/components/custom/date-picker";
import { FormSuccess } from "@/components/custom/form-success";
import { PasswordInput } from "@/components/custom/password-input";

import { PersonalInfomationSchema, FormSchema } from "../schema";
import { useEditUsersSettings } from "../api/use-edit-user-settings";

type FormValues = z.input<typeof FormSchema>;

interface Props {
  defaultValues?: FormValues;
  isOAuth?: boolean;
  systemRoles?: FormSystemRoleEnum;
  isFormModal?: boolean;
  userId?: string;
  workspaceId?: string;
}

export const PersonalInfomationForm = ({
  defaultValues,
  isOAuth,
  systemRoles = FormSystemRoleEnum.VIEWER,
  isFormModal = false,
  userId,
  workspaceId,
}: Props) => {
  const router = useRouter();
  const [error, setError] = useState<string | undefined>();
  const [success, setSuccess] = useState<string | undefined>();
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { update } = useSession();

  const editMutation = useEditUsersSettings();
  const CurrentUserQuery = useGetCurrentUser();

  const isPending =
    editMutation.isPending ||
    CurrentUserQuery.isLoading;

  // setting the systemRoles.
  let isCurrentUser = false;
  if ( CurrentUserQuery.data?.email === defaultValues?.email) {
    isCurrentUser = true;
  }

  let isReadOnly = true;
  let isSuperAdminOnly = false;
  // set the form for view purpose only.
  if ( systemRoles === FormSystemRoleEnum.VIEW_ONLY ) {
    isReadOnly = true;
    isSuperAdminOnly = false;
    isCurrentUser = false;
  }
  else if ( systemRoles === FormSystemRoleEnum.SUPER_ADMIN
    || CurrentUserQuery.data?.isSA
    || CurrentUserQuery.data?.role === UserRoleDB.SUPER_ADMIN
    || CurrentUserQuery.data?.role === UserRoleDB.ADMIN
  ) {
    isReadOnly = false;
    isSuperAdminOnly = true;
  }
  else if ( systemRoles === FormSystemRoleEnum.EDITOR
    || CurrentUserQuery.data?.role === UserRoleDB.ADMIN
  ) {
    isReadOnly = false;
  }

  const handleRedirect = async () => {
    if (!userId) return;
    
    setIsLoading(true);
    const path = workspaceId
      ? `/workspaces/${workspaceId}/settings/users/${userId}`
      : `/settings/users/${userId}`;

    router.push(path);
  }

  // TODO: fix the typescript error for birthDate.
  const form = useForm<z.infer<typeof PersonalInfomationSchema>>({
    resolver: zodResolver(PersonalInfomationSchema),
    defaultValues: {
      name:               defaultValues?.name || "",
      password:           "",
      newPassword:        "",
      firstName:          defaultValues?.firstName || "",
      lastName:           defaultValues?.lastName ||  "",
      middleName:         defaultValues?.middleName || "",
      email:              defaultValues?.email || "",
      prevEmail:          defaultValues?.email || "",
      role:               defaultValues?.role,
      isTwoFactorEnabled: defaultValues?.isTwoFactorEnabled,
      image:              defaultValues?.image || "",
      // birthDate:          defaultValues?.birthDate
      //                       ? new Date(defaultValues.birthDate)
      //                       : undefined,
      contactNo:          defaultValues?.contactNo || "",
      address:            defaultValues?.address || "",
    }
  });

  const { resetField } = form;

  const onSubmit = (values: z.infer<typeof PersonalInfomationSchema>) => {
    editMutation.mutate(
      values,
      {
        onError:(data) => {
          setSuccess(undefined);
          resetField("password");
          resetField("newPassword");
          setError(data.message);
        },
        onSuccess: (data) => {
          setError(undefined);
          resetField("password");
          resetField("newPassword");
          if ("success" in data) {
            update();
            setSuccess(data.success);
            router.refresh();
          } else if ("error" in data) {
            setSuccess(undefined);
            setError(data.error);
          }
        }
      }
    )
  }

  return (
    <Form  {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className={cn(
          "flex flex-col m-1 pb-5 border-b-2",
          !isFormModal && "xl:flex-row xl:pb-7"
        )}>
          <div className={cn(
            "w-full",
            !isFormModal && "xl:flex-row xl:w-1/2"
          )}>
            <CardTitle className='text-xl'>Personal Information</CardTitle>
            <CardDescription className='pt-2'>
              Manage your personal information and role.
            </CardDescription>
            <div className="py-4 xl:pt-20 w-full flex justify-center">
              <FormField
                disabled={isPending}
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormControl>
                      <SingleImageUploaderWithPreview
                        category="profilePic"
                        onChange={field.onChange}
                        value={field.value}
                        allowEditing={(
                          isFormModal ? false
                            : !isReadOnly
                        )}
                        width={250}
                        height={250}
                        isRounded={true}
                        objectFit="fill"
                        maxFileSize={5}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            
            <div className={cn("flex w-full space-x-4 px-2 py-4")}>
              <FormField
                control={form.control}
                name="firstName"
                render={({ field }) => (
                  <FormItem className="w-1/2">
                    <FormLabel className="text-md">First Name</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        disabled={isPending}
                        placeholder="First Name"
                        readOnly={isReadOnly}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="middleName"
                render={({ field }) => (
                  <FormItem className={cn(
                      "w-1/2"
                    )}
                  >
                    <FormLabel className="text-md">Middle Name (optional)</FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        disabled={isPending}
                        placeholder="Middle Name"
                        readOnly={isReadOnly}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="lastName"
              render={({ field }) => (
                <FormItem className="px-2">
                  <FormLabel className="text-md">Last Name</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      disabled={isPending}
                      placeholder="Last Name"
                      readOnly={isReadOnly}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>

          <div className={cn(
            "w-full space-y-6 py-4 px-2",
            !isFormModal && "xl:w-1/2 xl:pt-20"
          )}>
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-md">Email</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      disabled={isPending}
                      placeholder="gg.ggwapofy@example.com"
                      type="email"
                      readOnly={isOAuth || !isSuperAdminOnly}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />          
            <FormField
              control={form.control}
              name="contactNo"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-md">Contact No.</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      disabled={isPending}
                      placeholder="+63 XXX XXXX XXX"
                      readOnly={isReadOnly}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className={cn("grid space-y-6")}>          
{/* TODO: fix the typescript error for birthDate. */}
              {/* <FormField
                control={form.control}
                name="birthDate"
                render={({ field }) => (
                  <FormItem className="w-48">
                    <FormLabel className="text-md">Birth Date</FormLabel>
                    <FormControl>
                      <DatePicker
                        value={field.value || undefined}
                        onChange={field.onChange || undefined}
                        disabled={isPending}
                        isReadOnly={isReadOnly}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              /> */}
              <FormField
                control={form.control}
                name="role"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select
                      disabled={!isSuperAdminOnly || isPending}
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        { (CurrentUserQuery.data?.isSA || CurrentUserQuery.data?.role === UserRoleDB.SUPER_ADMIN) &&
                          <SelectItem value={UserRoleDB.SUPER_ADMIN}>
                            Super Admin
                          </SelectItem>
                        }
                        <SelectItem value={UserRoleDB.ADMIN}>
                          Admin
                        </SelectItem>
                        <SelectItem value={UserRoleDB.STORE_OWNER}>
                          Store Owner
                        </SelectItem>
                        <SelectItem value={UserRoleDB.STORE_MANAGER}>
                          Store Manager
                        </SelectItem>
                        <SelectItem value={UserRoleDB.DELIVERY_RIDER}>
                          Rider
                        </SelectItem>
                        <SelectItem value={UserRoleDB.USER}>
                          User
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>Roles can only be changed by system admin.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-md">Address</FormLabel>
                  <FormControl>
                    <Textarea
                      {...field}
                      disabled={isPending}
                      className="resize-none"
                      placeholder="Address"
                      readOnly={isReadOnly}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>          
        </div>

        { (isCurrentUser && !isOAuth && !isFormModal) &&
          <div className="w-full xl:w-1/2 px-2 py-5">
            <CardTitle className='text-xl'>Security Section</CardTitle>
            <CardDescription className='pt-2'>Manage your security settings.</CardDescription>

            <div className={cn("w-full space-y-4 px-2 py-4")}>
              {(isOAuth === false ) &&(
                <FormField
                  control={form.control}
                  name="isTwoFactorEnabled"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg p-3 shadow-sm bg-secondary border">
                      <div className="space-y-0.5">
                        <FormLabel>Two Factor Authentication</FormLabel>
                        <FormDescription>
                          Enable two factor authentication for your account
                        </FormDescription>
                      </div>
                      <FormControl>
                        <Switch
                          disabled={isPending || !isCurrentUser}
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              )}

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-md">Password</FormLabel>
                    <FormControl>
                      <PasswordInput
                        {...field}
                        disabled={isPending}
                        placeholder="@samplE1234"
                      />
                    </FormControl>
                    <FormDescription>
                      Input your current password
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="newPassword"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-md">New Password</FormLabel>
                    <FormControl>
                      <PasswordInput
                        {...field}
                        disabled={isPending}
                        placeholder="@samplE1234"
                      />
                    </FormControl>
                    <FormDescription>
                      Input your new password
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
        }

        <div className="w-full px-2 py-2">
          <FormError message={error} />
          <FormSuccess message={success} />
          <div className='flex justify-end mt-3'>
            { (!isReadOnly || (isCurrentUser && !isOAuth)) &&
              <Button
                disabled={isPending}
                type="submit"
              >
                {isPending &&
                  <Loader2 className="h-4 w-4 text-slate-300 animate-spin" />
                }
                Save personal settings
              </Button>
            }
            { (systemRoles === FormSystemRoleEnum.VIEW_ONLY) &&
              <Button
                disabled={isPending}
                type="button"
                onClick={handleRedirect}
              >
                {isLoading &&
                  <Loader2 className="h-4 w-4 text-slate-300 animate-spin" />
                }
                View More
              </Button>
            }
          </div>
        </div>
      </form>
    </Form>
  )
}

PersonalInfomationForm.Skeleton = function SkeletonPersonalInfomationForm({
  isFormModal
}: {
  isFormModal?: boolean;
}) {
  return (
    <div className={cn(
      "flex flex-col m-1 pb-5 border-b-2 animate-pulse",
      !isFormModal && "xl:flex-row xl:pb-7"
    )}>
      {/* Left Section (Avatar + Name Fields) */}
      <div className={cn(
        "w-full space-y-4",
        !isFormModal && "xl:w-1/2"
      )}>
        <div className="h-6 w-48 mb-1 rounded-md bg-muted" />
        <div className="h-4 w-96 mb-4 rounded-md bg-muted" />

        <div className="flex justify-center py-4">
          <Skeleton className="h-[250px] w-[250px] rounded-full" />
        </div>

        <div className="flex w-full space-x-4 px-2">
          <Skeleton className="h-10 w-1/2 rounded-md" />
          <Skeleton className="h-10 w-1/2 rounded-md" />
        </div>

        <div className="px-2">
          <Skeleton className="h-10 w-full rounded-md" />
        </div>
      </div>

      {/* Right Section (Email, Role, etc.) */}
      <div className={cn(
        "w-full",
        !isFormModal && "xl:w-1/2"
      )}>
        <div className={cn(
          "w-full space-y-6 py-4 px-2",
          !isFormModal && "xl:pt-20"
        )}>
          <Skeleton className="h-10 w-full rounded-md" />
          <Skeleton className="h-10 w-full rounded-md" />
          <div className="grid space-y-6">
            <Skeleton className="h-10 w-48 rounded-md" />
            <Skeleton className="h-10 w-full rounded-md" />
          </div>
          <Skeleton className="h-24 w-full rounded-md" />
          <Skeleton className="h-16 w-full rounded-md" />
          
        </div>

        {/* Footer */}
        <div className="w-full px-2 py-2">
          <div className="flex justify-end mt-3">
            <Skeleton className="h-10 w-48 rounded-md" />
          </div>
        </div>
      </div>
    </div>
  );
};