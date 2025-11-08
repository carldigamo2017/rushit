import * as z from "zod";
import {
  PaymentStatusDB,
  PaymentMethodDB,
  DeliveryStatusDB
} from "@/db/schema/stores";

export const TransactionsSchema = z.object({
  id:             z.number().optional(),
  userId:         z.string(),
  storeId:        z.number(),
  totalAmount:    z.number(),
  status:         z.enum([
                    PaymentStatusDB.PENDING,
                    PaymentStatusDB.CANCELLED,
                    PaymentStatusDB.COMPLETED,
                  ]).optional(),
  paymentMethod:  z.enum([
                    PaymentMethodDB.CASH,
                    PaymentMethodDB.CARD,
                    PaymentMethodDB.E_WALLET,
                    PaymentMethodDB.BANK_TRANSFER,
                  ]).optional(),
  deliveryStatus: z.enum([
                    DeliveryStatusDB.CANCELED,
                    DeliveryStatusDB.PREPARING,
                    DeliveryStatusDB.FOR_DELIVERY,
                    DeliveryStatusDB.NO_SHOW,
                    DeliveryStatusDB.COMPLETED,
                  ]).optional(),
})

export const UpdataPaymentMethodSchema = z.object({
  id:             z.number(),
  paymentMethod:  z.enum([
                    PaymentMethodDB.CASH,
                    PaymentMethodDB.CARD,
                    PaymentMethodDB.E_WALLET,
                    PaymentMethodDB.BANK_TRANSFER,
                  ]).optional(),
})

export const UpdataTransactionsStatusSchema = z.object({
  id:             z.number(),
  status:         z.enum([
                    PaymentStatusDB.PENDING,
                    PaymentStatusDB.CANCELLED,
                    PaymentStatusDB.COMPLETED,
                  ]).optional(),
})

export const UpdateDeliveryStatusSchema = z.object({
  id:             z.number(),
  deliveryStatus: z.enum([
                    DeliveryStatusDB.CANCELED,
                    DeliveryStatusDB.PREPARING,
                    DeliveryStatusDB.FOR_DELIVERY,
                    DeliveryStatusDB.NO_SHOW,
                    DeliveryStatusDB.COMPLETED,
                  ]).optional(),
})