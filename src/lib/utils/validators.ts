/**
 * zod schemas — single source of truth for form validation across screens.
 */
import { z } from "zod";
import { isValidBdPhone } from "@/lib/auth/phoneEmail";

const bdPhone = z
  .string()
  .min(1, "ফোন নম্বর দিন")
  .refine(isValidBdPhone, "সঠিক বাংলাদেশি মোবাইল নম্বর দিন");

const password = z
  .string()
  .min(6, "পাসওয়ার্ড অন্তত ৬ অক্ষরের হতে হবে")
  .max(64, "পাসওয়ার্ড অনেক বড়");

const email = z.string().email("সঠিক ইমেইল দিন");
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
  displayName: required("নাম দিন"),
  district: required("জেলা নির্বাচন করুন"),
});
export const signupByEmailSchema = z.object({
  identifier: email,
  password,
  displayName: required("নাম দিন"),
  district: required("জেলা নির্বাচন করুন"),
});

// ---- Product ------------------------------------------------------------

export const productFormSchema = z.object({
  nameBn: required("পণ্যের নাম (বাংলা)"),
  nameEn: required("Product name (English)"),
  // Defaults live in the form's defaultValues — keeping them off the schema so
  // the zod input type === output type (otherwise RHF's resolver typing breaks).
  descriptionBn: z.string().trim().max(500, "৫০০ অক্ষরের মধ্যে রাখুন"),
  descriptionEn: z.string().trim().max(500, "Keep under 500 characters"),
  category: z.enum(["rice", "vegetables", "fruits", "fish", "dairy", "spices", "poultry"]),
  // Numeric fields are stored as numbers in the form state; the screens
  // convert string input → number at the boundary so we can avoid z.coerce
  // (which makes input/output types diverge and breaks RHF's resolver typing).
  pricePerUnit: z.number().positive("দাম শূন্যের বেশি হতে হবে"),
  unit: z.enum(["kg", "litre", "piece", "dozen", "bundle"]),
  quantityAvailable: z.number().nonnegative("পরিমাণ ০ বা তার বেশি হতে হবে"),
});
export type ProductFormValues = z.infer<typeof productFormSchema>;

// ---- Order --------------------------------------------------------------

export const placeOrderSchema = z.object({
  quantity: z.number().positive("পরিমাণ শূন্যের বেশি হতে হবে"),
  addressLine1: required("ঠিকানা লিখুন"),
  district: required("জেলা নির্বাচন করুন"),
  phone: bdPhone,
});
export type PlaceOrderValues = z.infer<typeof placeOrderSchema>;
