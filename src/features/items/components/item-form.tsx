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
  FieldDescription,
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

import { ItemSchema  } from "../schema";
import { useGetItem } from "../api/use-get-item";
import { getStoreById } from "@/features/stores/utils/stores";
import { useCreateItem } from "../api/use-create-item";
// import { useUpdateStore } from "../api/use-update-store";

interface StoreFormProps {
  id?: number;
  storeId: number;
  storeSlug: string;
  isCreate?: boolean;
  isUpdate?: boolean;
  isReadOnly?: boolean;
}
// TODO: support is modification case.
export function ItemForm({
  id,
  storeId,
  storeSlug,
  isReadOnly = true,
  isCreate = false,
  isUpdate = false,
}: StoreFormProps) {
  const router = useRouter();
  const itemQuery = useGetItem(id,storeSlug);
  
  const form = useForm<z.infer<typeof ItemSchema>>({
    resolver: zodResolver(ItemSchema),
    defaultValues: {
      id:             undefined,
      storeId:        storeId,
      name:           "",
      description:    "",
      image:          "",
      price:          "0",
      quantity:       "0",
    }
  });

  useEffect(() => {
    if (itemQuery?.data) {
      form.reset({
        id:           itemQuery.data.id || undefined,
        storeId:      itemQuery.data.storeId,
        name:         itemQuery.data.name || "",
        description:  itemQuery.data.description || "",
        image:        itemQuery.data.image || "",
        price:        String(itemQuery.data.price) || "0",
        quantity:     String(itemQuery.data.quantity) || "0",
      });
    }
  }, [itemQuery?.data, form]);

  const createMutation = useCreateItem();
  // const editMutation = useUpdateStore();

  const isPending = itemQuery.isPending 
    || createMutation.isPending
    // || editMutation.isPending;

  // const handleNameChange = (event: React.ChangeEvent<HTMLInputElement>) => {
  //   const nameValue = event.target.value;
  //   form.setValue('slug', kebabCase(nameValue));
  // };

  const onSubmit = (values: z.input<typeof ItemSchema>) => {
    console.log("onSubmit")
    if (isCreate) {
      console.log("isCreate true")
      createMutation.mutate(
        values,
        {
          onSuccess(data) {
            if ('success' in data) {
              router.refresh();
              router.push(`/stores/${storeSlug}`);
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
    // if (isUpdate)
    //   editMutation.mutate(
    //     values,
    //     {
    //       onSuccess(data) {
    //         if ('success' in data) {
    //           router.push(`/stores/${values.slug}/information`);
    //         }
    //         else {
    //           console.log("Success: ", data.error)
    //         }
    //       },

    //       onError(error) {
    //         console.log(error.message)
    //       },
    //     }
    //   );
    // }
  }

  return (
    <Card className="w-full max-h-full mx-auto shadow-2xl border rounded-2xl ">
      <CardContent>
        <form
          id="item-form"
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
                      category="itemPic"
                      onChange={field.onChange}
                      value={field.value}
                      allowEditing={!isReadOnly}
                      width={350}
                      height={350}
                      isRounded={false}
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
                      <FieldLabel htmlFor="item-form-name-label">
                        Item Name:
                      </FieldLabel>
                      <Input
                        {...field}
                        id="item-form-name-input"
                        aria-invalid={fieldState.invalid}
                        placeholder="Item Name"
                        autoComplete="name"
                        readOnly={isReadOnly}
                      />
                      {fieldState.invalid && (
                        <FieldError errors={[fieldState.error]} />
                      )}
                    </Field>
                  )}
                />

                {/* description */}
                <Controller
                  name="description"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="item-form-description-label">
                        Description:
                      </FieldLabel>
                      <InputGroup className="w-full">
                        <InputGroupTextarea
                          {...field}
                          value={field.value ?? ""}
                          id="item-form-address-input"
                          placeholder="Item description ..."
                          rows={4}
                          className="min-h-16 resize-none"
                          aria-invalid={fieldState.invalid}
                          readOnly={isReadOnly}
                        />
                        <InputGroupAddon align="block-end">
                          <InputGroupText className="tabular-nums" hidden={isReadOnly}>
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

                {/* Price. */}
                <Controller
                  name="price"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="item-form-price-label">
                      Price:
                    </FieldLabel>
                    <Input
                      {...field}
                      id="item-form-name-input"
                      aria-invalid={fieldState.invalid}
                      placeholder="100.0"
                      readOnly={isReadOnly}
                    />
                    <FieldDescription>
                      Price is in Peso unit
                    </FieldDescription>
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                  )}
                />

                {/* Quantity. */}
                <Controller
                  name="quantity"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="item-form-quantity-label">
                      Quantity:
                    </FieldLabel>
                    <Input
                      {...field}
                      id="item-form-quantity-input"
                      aria-invalid={fieldState.invalid}
                      placeholder="+63 XXX XXXX XXX"
                      readOnly={isReadOnly}
                    />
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
          <Button hidden={isReadOnly} type="button" variant="outline" onClick={() => form.reset()}>
            Reset
          </Button>
          <Button hidden={isReadOnly} type="submit" form="item-form">
            Submit
          </Button>
        </Field>
      </CardFooter>
    </Card>
  )
}