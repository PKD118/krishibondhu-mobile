/**
 * zod schemas — single source of truth for form validation across screens.
 *
 * Error messages are translation keys (e.g. "validation.phone.required"); the
 * form display layer feeds them through `tError()` from @/lib/i18n so the same
 * schema renders the right language depending on the active locale.
 */
import { z } from "zod";
import { isValidBdPhone } from "@/lib/auth/phoneEmail";

const bdPhone = z
  .string()
  .min(1, "validation.phone.required")
  .refine(isValidBdPhone, "validation.phone.invalid");

const password = z
  .string()
  .min(6, "validation.password.tooShort")
  .max(64, "validation.password.tooLong");

const email = z.string().email("validation.email.invalid");
const required = (msg: string) => z.string().trim().min(1, msg);

// ---- Auth ---------------------------------------------------------------

export const loginByPhoneSchema = z.object({
  identifier: bdPhone,
  password,
});
export const loginByEmailSchema = z.object({
  identifier: email,
  password,
});
export const adminLoginSchema = z.object({
  identifier: email,
  password,
});

export const signupByPhoneSchema = z.object({
  identifier: bdPhone,
  password,
  displayName: required("validation.displayName.required"),
  district: required("validation.district.required"),
});
export const signupByEmailSchema = z.object({
  identifier: email,
  password,
  displayName: required("validation.displayName.required"),
  district: required("validation.district.required"),
});

// ---- Product ------------------------------------------------------------

export const productFormSchema = z.object({
  nameBn: required("validation.productNameBn.required"),
  nameEn: required("validation.productNameEn.required"),
  // Defaults live in the form's defaultValues — keeping them off the schema so
  // the zod input type === output type (otherwise RHF's resolver typing breaks).
  descriptionBn: z.string().trim().max(500, "validation.description.tooLong"),
  descriptionEn: z.string().trim().max(500, "validation.description.tooLong"),
  category: z.enum(["rice", "vegetables", "fruits", "fish", "dairy", "spices", "poultry", "fertilizer"]),
  // Numeric fields are stored as numbers in the form state; the screens
  // convert string input → number at the boundary so we can avoid z.coerce
  // (which makes input/output types diverge and breaks RHF's resolver typing).
  pricePerUnit: z.number().positive("validation.pricePerUnit.positive"),
  unit: z.enum(["kg", "litre", "piece", "dozen", "bundle"]),
  quantityAvailable: z.number().nonnegative("validation.quantityAvailable.nonnegative"),
});
export type ProductFormValues = z.infer<typeof productFormSchema>;

// ---- Order --------------------------------------------------------------

export const placeOrderSchema = z.object({
  quantity: z.number().positive("validation.quantity.positive"),
  addressLine1: required("validation.addressLine1.required"),
  district: required("validation.district.required"),
  phone: bdPhone,
});
export type PlaceOrderValues = z.infer<typeof placeOrderSchema>;
