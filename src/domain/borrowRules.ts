// กฎของระบบยืม-คืน (CP2–CP4)
// ไฟล์นี้ไม่ใช้ document หรือ DOM จึงเทสได้ด้วย npm test
//
// ทุกฟังก์ชัน:
// - รับ readonly Equipment[] และห้ามแก้ array หรือ object ที่รับเข้ามา
// - คืน array ชุดใหม่ (ใช้ filter, map, spread)
// - ทำผิดกฎให้ throw new Error("เหตุผลที่อ่านรู้เรื่อง")
//
// วิธีทำ: ลบบรรทัด return todo(...) ของฟังก์ชันนั้นทิ้ง แล้วเขียนโค้ดเอง
import type { Equipment } from "../types";

/** ยืมพร้อมกันได้ไม่เกินกี่ชิ้นต่อคน */
export const MAX_BORROW = 3;

// ใช้ภายในไฟล์นี้เท่านั้น จึงไม่ export
function countHeld(items: readonly Equipment[], userId: string): number {
  return items.filter((item) => item.borrowedBy === userId).length;
}

// ---------- CP2 ----------

/** คืนเฉพาะอุปกรณ์ที่ status เป็น "available" */
export function listAvailable(items: readonly Equipment[]): Equipment[] {
  return items.filter((item) => item.status === "available");
}

/**
 * ยืมได้เมื่อครบทั้งสามข้อ:
 * 1. มีอุปกรณ์ id นี้อยู่ (ใช้ find แล้วเช็ค undefined)
 * 2. อุปกรณ์ชิ้นนั้นว่าง
 * 3. userId ถือไว้ไม่ถึง MAX_BORROW ชิ้น (ใช้ countHeld)
 * ไม่ผ่านข้อไหนให้ return false (ไม่ต้อง throw)
 */
export function canBorrow(items: readonly Equipment[], id: number, userId: string): boolean {
  const check_equipment = items.find((item) => item.id === id);

  if(check_equipment === undefined){
    return false;
  }

  if(check_equipment.status === "available"){

    if(countHeld(items,userId) < MAX_BORROW){
      return true;

    }else{
      return false;
    }
    
    }
    return false;
}
 


// ---------- CP3 ----------


export function borrowItem(items: readonly Equipment[], id: number, userId: string): Equipment[] {

  // ตรวจสอบว่าสามารถยืมได้หรือไม่
  if (canBorrow(items, id, userId) === false) {
    throw new Error("Cannot borrow this equipment");
  }

  // สร้าง Array ใหม่
  return items.map((item) => {
    if (item.id === id) {
      return {
        ...item,
        status: "borrowed",
        borrowedBy: userId
      };
    }

    return item;
  });
}

export function returnItem(items: readonly Equipment[], id: number): Equipment[] {

  // ค้นหาอุปกรณ์
  const check_equipment = items.find((item) => item.id === id);

  // ตรวจสอบว่าพบอุปกรณ์หรือไม่
  if (check_equipment === undefined) {
    throw new Error("Equipment not found");
  }

  // ตรวจสอบสถานะอุปกรณ์
  if (check_equipment.status === "borrowed") {
    // สร้าง Array ใหม่
    return items.map((item) => {
      if (item.id === id) {
        const { borrowedBy, ...rest } = item;

        return {
          ...rest,
          status: "available"
        };
      }

      return item;
    });
  }

  throw new Error("Equipment is not borrowed");
}

// ---------- CP4 ----------

/**
 * คืน array ใหม่ที่มีอุปกรณ์ชิ้นใหม่ต่อท้าย status เป็น "available"
 * - ตัดช่องว่างหน้าหลังชื่อ (trim) ถ้าเหลือชื่อว่างให้ throw
 * - id = id ที่มากที่สุดในรายการ + 1 (รายการว่างได้ id 1)
 *   ระวัง: items.length + 1 ได้ id ซ้ำ หลังลบรายการกลางออก
 */

/**
 * คืน array ใหม่ที่มีอุปกรณ์ชิ้นใหม่ต่อท้าย status เป็น "available"
 * - ตัดช่องว่างหน้าหลังชื่อ (trim) ถ้าเหลือชื่อว่างให้ throw
 * - id = id ที่มากที่สุดในรายการ + 1
 */
export function addItem(items: readonly Equipment[], name: string): Equipment[] {

  // ตัดช่องว่างหน้าหลังชื่อ
  const cleanName = name.trim();

  // ตรวจสอบชื่อว่าง
  if (cleanName === "") {
    throw new Error("Equipment name cannot be empty");
  }

  // หา ID ที่มากที่สุด
  const ids = items.map((item) => item.id);
  const maxId = Math.max(0, ...ids);

  // สร้างอุปกรณ์ใหม่
  const newItem: Equipment = {
    id: maxId + 1,
    name: cleanName,
    status: "available"
  };

  // เพิ่มอุปกรณ์และคืน Array ใหม่
  return [...items, newItem];
}

/**
 * คืน array ใหม่ที่ไม่มีอุปกรณ์ id นี้
 */
export function removeItem(items: readonly Equipment[], id: number): Equipment[] {

  // กรองอุปกรณ์ที่ไม่ใช่ ID ที่ต้องการลบ
  return items.filter((item) => {
    if (item.id === id) {
      return false;
    }

    return true;
  });
}
