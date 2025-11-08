"use client"

import * as z from "zod";
import { cn } from "@/lib/utils";
import { useEffect } from "react";
import { kebabCase } from "lodash";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";

import { SingleImageUploaderWithPreview } from "@/features/fileManager/components/single-image-uploader-with-preview";

import {
  BadgeAlert, 
} from "lucide-react"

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
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  InputGroup,
  InputGroupText,
  InputGroupInput,
  InputGroupAddon,
  InputGroupButton,
  InputGroupTextarea,
} from "@/components/ui/input-group";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

import { StoreSchema  } from "../schema";
import { useGetStore } from "../api/use-get-store";
import { useCreateStore } from "../api/use-create-store";
import { useUpdateStore } from "../api/use-update-store";

interface StoreFormProps {
  id?: number;
  isCreate?: boolean;
  onClose?: () => void;
  readonly?: boolean;
}

export function StoreForm({
  id,
  isCreate = false,
  onClose,
  readonly = false,
}: StoreFormProps) {
  const router = useRouter();
  const storeQuery = useGetStore(id);
  
  const form = useForm<z.infer<typeof StoreSchema>>({
    resolver: zodResolver(StoreSchema),
    defaultValues: {
      id:             undefined,
      name:           "",
      slug:           "",
      contactNo:      "",
      address:        "",
      image:          "",
    }
  });

  useEffect(() => {
    if (storeQuery?.data) {
      form.reset({
        id: storeQuery.data.id || undefined,
        name: storeQuery.data.name || "",
        slug: storeQuery.data.slug || "",
        image: storeQuery.data.image || "",
        contactNo: storeQuery.data.contactNo || "",
        address: storeQuery.data.address || "",
      });
    }
  }, [storeQuery?.data, form]);

  const createMutation = useCreateStore();
  const editMutation = useUpdateStore();

  const isPending =
    storeQuery.isPending ||
    createMutation.isPending ||
    editMutation.isPending;

  const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const nameValue = event.target.value;
    form.setValue('slug', kebabCase(nameValue));
  };

  const onSubmit = (values: z.input<typeof StoreSchema>) => {
    if (isCreate) {
      createMutation.mutate(
        values,
        {
          onSuccess(data) {
            if ('success' in data) {
              router.refresh();
              router.push(`/home`);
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
    else {
      editMutation.mutate(
        values,
        {
          onSuccess(data) {
            if ('success' in data) {
              router.push(`/stores/${values.slug}/information`);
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
  }

  return (
    <Card className="w-full max-h-full mx-auto shadow-2xl border rounded-2xl ">
      <CardHeader>
        <CardTitle className='pt-0 font-semibold text-3xl'>
          Store {isCreate ? "Create" : "Update"}
        </CardTitle>
        <CardDescription>
          Manage store information.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form
          id="store-form"
          onSubmit={form.handleSubmit(onSubmit)}
        >
          <FieldGroup>
            <div className="w-full flex flex-col lg:flex-row grid-cols-1 lg:grid-cols-2 space-x-2">
              <div className="w-full flex justify-center items-center">

                {/* image */}
                <Controller
                  name="image"
                  control={form.control}
                  render={({ field }) => (
                    <SingleImageUploaderWithPreview
                      category="storePic"
                      onChange={field.onChange}
                      value={field.value}
                      allowEditing={!readonly}
                      width={250}
                      height={250}
                      isRounded={true}
                      objectFit="fill"
                      maxFileSize={5}
                    />
                  )}
                />
              </div>

              <div className={cn("flex flex-col w-full space-y-4 px-2 py-4")}>
                {/* name */}
                <Controller
                  name="name"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="store-form-name-label">
                        Store Name:
                      </FieldLabel>
                      <Input
                        {...field}
                        readOnly={readonly}
                        id="store-form-name-input"
                        aria-invalid={fieldState.invalid}
                        placeholder="Store Name"
                        autoComplete="name"
                        onChange={(e) => {
                          field.onChange(e);
                          handleNameChange(e);
                        }}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                {/* slug */}
                <Controller
                  name="slug"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                    <FieldLabel className="text-md" htmlFor="store-form-slug-label">
                      Slug:
                    </FieldLabel>
                    <InputGroup>
                      <InputGroupInput
                        {...field}
                        value={field.value ?? ""}
                        id="store-form-slug-input"
                        placeholder="example.com"
                        className="pl-1!"
                        readOnly={readonly}
                      />
                      <InputGroupAddon>
                        <InputGroupText>https://</InputGroupText>
                      </InputGroupAddon>
                      <InputGroupAddon align="inline-end">
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <InputGroupButton className="rounded-full" size="icon-xs">
                              <BadgeAlert />
                            </InputGroupButton>
                          </TooltipTrigger>
                          <TooltipContent>
                            A slug is a human-readable that must be unique. It's often used in URLs.
                          </TooltipContent>
                        </Tooltip>
                      </InputGroupAddon>
                    </InputGroup>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                  )}
                />

                {/* contact no. */}
                <Controller
                  name="contactNo"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="store-form-contactNo-label">
                      Contact Number:
                    </FieldLabel>
                    <Input
                      {...field}
                      id="store-form-name-input"
                      aria-invalid={fieldState.invalid}
                      placeholder="+63 XXX XXXX XXX"
                      readOnly={readonly}
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                  )}
                />

                {/* address */}
                <Controller
                  name="address"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="store-form-address-label">
                        Address:
                      </FieldLabel>
                      <InputGroup className="w-full">
                        <InputGroupTextarea
                          {...field}
                          value={field.value ?? ""}
                          id="store-form-address-input"
                          placeholder="Street, City, Province, Country, Zip Code."
                          rows={4}
                          className="min-h-16 resize-none"
                          aria-invalid={fieldState.invalid}
                          readOnly={readonly}
                        />
                        <InputGroupAddon align="block-end">
                          <InputGroupText className="tabular-nums" hidden={readonly}>
                            {(field.value ?? "").length}/200 characters
                          </InputGroupText>
                        </InputGroupAddon>
                      </InputGroup>
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />
              </div>
            </div>
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter>
        <Field orientation="horizontal">
          <Button hidden={readonly} type="button" variant="outline" onClick={() => form.reset()}>
            Reset
          </Button>
          <Button hidden={readonly} type="submit" form="store-form">
            Submit
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}