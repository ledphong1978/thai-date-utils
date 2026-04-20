/* Thai Calendar Mini ©2026 Ledphong  [2026-04-20] */

// ===== ใส่ STYLE ผ่าน SCRIPT =====
(function addStyles() {
    const css = `
  .date-wrapper{
    width:100%;
    max-width:100%;
    position:relative;
  }
  .calendar{position:absolute;top:110%;left:0;width:300px;max-width:300px;background:#fff;border:1px solid #dee2e6;border-radius:.75rem;box-shadow:0 .75rem 2rem rgba(0,0,0,.15);padding:.75rem;display:none;z-index:1050;touch-action: pan-y;}
  .cal-header{display:flex;justify-content:space-between;align-items:center;margin-bottom:.5rem;}
  .cal-header button{border:0;background:none;font-size:1.25rem;padding:.25rem .5rem;}
  .cal-title{font-weight:600;cursor:pointer;}
  .cal-grid{display:grid;grid-template-columns:repeat(7,1fr);text-align:center;font-size:.875rem;transition:transform .25s ease;will-change:transform;}
  .cal-grid div{padding:.35rem 0;}
  .week{font-weight:600;color:#6c757d;}
  .day{cursor:pointer;border-radius:.5rem;}
  .day:hover{background:#f1f3f5;}
  .day.today{border:1px solid #0d6efd;font-weight:600;}
  .day.active{background:#0d6efd;color:#fff;}
  .selector{display:grid;grid-template-columns:repeat(3,1fr);gap:.5rem;}
  .selector div{padding:.5rem 0;text-align:center;border-radius:.5rem;cursor:pointer;}
  .selector div:hover{background:#f1f3f5;}
  .selector .active{background:#0d6efd;color:#fff;}
  `;
    const style = document.createElement("style");
    style.textContent = css;
    document.head.appendChild(style);
})();

// ===== MAIN FUNCTION =====
function thaiCalendar(selector, options = {}) {

    // ===== DEFAULT OPTION =====
    const defaults = {
        autoShow: true,
        closeOnSelect: true,
        minYear: 2400,
        maxYear: 2600
    };
    const config = Object.assign({}, defaults, options);

    const input = $(selector);
    const calendar = $('<div class="calendar"></div>');
    input.parent().append(calendar);

    const monthsTH = [
        "มกราคม", "กุมภาพันธ์", "มีนาคม", "เมษายน", "พฤษภาคม", "มิถุนายน",
        "กรกฎาคม", "สิงหาคม", "กันยายน", "ตุลาคม", "พฤศจิกายน", "ธันวาคม"
    ];
    const weeksTH = ["อา", "จ", "อ", "พ", "พฤ", "ศ", "ส"];

    let today = new Date(),
        month = today.getMonth(),
        yearBE = today.getFullYear() + 543,
        selected = null,
        invalid = false,
        view = "day";

    const todayDate = today.getDate(),
        todayMonth = today.getMonth(),
        todayYearBE = today.getFullYear() + 543;

    const daysInMonth = (y, m) => new Date(y - 543, m + 1, 0).getDate();

    const isValidDate = (d, m, y) => {
        const t = new Date(y - 543, m - 1, d);
        return t.getFullYear() === y - 543 &&
            t.getMonth() === m - 1 &&
            t.getDate() === d;
    };

    // ===== RENDER =====
    function render() {
        dx = 0; // ⭐ เพิ่มบรรทัดนี้
        calendar.html("");

        const header = $('<div class="cal-header"></div>');
        const prev = $('<button>‹</button>').on("click", () => navigate(-1));
        const next = $('<button>›</button>').on("click", () => navigate(1));

        const title = $('<div class="cal-title"></div>')
            .text(`${monthsTH[month]} ${yearBE}`)
            .on("click", () => {
                view = view === "day" ? "month" : view === "month" ? "year" : "day";
                render();
            });

        header.append(prev, title, next);
        calendar.append(header);

        if (view === "day") renderDays();
        if (view === "month") renderMonths();
        if (view === "year") renderYears();
    }

    function navigate(step) {
        if (view === "day") {
            month += step;
            if (month < 0) {
                month = 11;
                yearBE--;
            }
            if (month > 11) {
                month = 0;
                yearBE++;
            }
        } else if (view === "month") {
            yearBE += step;
        } else {
            yearBE += step * 12;
        }
        yearBE = Math.max(config.minYear, Math.min(config.maxYear, yearBE));
        render();
    }

    function renderDays() {
        const grid = $('<div class="cal-grid"></div>');
        weeksTH.forEach(w => grid.append(`<div class="week">${w}</div>`));

        const first = new Date(yearBE - 543, month, 1).getDay();
        for (let i = 0; i < first; i++) grid.append("<div></div>");

        for (let d = 1; d <= daysInMonth(yearBE, month); d++) {
            const cell = $(`<div class="day">${d}</div>`);

            if (d === todayDate && month === todayMonth && yearBE === todayYearBE)
                cell.addClass("today");

            if (selected && selected.d === d && selected.m === month && selected.y === yearBE)
                cell.addClass("active");

            cell.on("click", () => {
                selected = {
                    d,
                    m: month,
                    y: yearBE
                };
                input.val(`${String(d).padStart(2,"0")}/${String(month+1).padStart(2,"0")}/${yearBE}`);
                invalid = false;
                if (config.closeOnSelect) calendar.hide();
            });

            grid.append(cell);
        }
        calendar.append(grid);
    }

    function renderMonths() {
        const box = $('<div class="selector"></div>');
        monthsTH.forEach((m, i) => {
            const c = $(`<div>${m}</div>`);
            if (i === month) c.addClass("active");
            c.on("click", () => {
                month = i;
                view = "year";
                render();
            });
            box.append(c);
        });
        calendar.append(box);
    }

    function renderYears() {
        const box = $('<div class="selector"></div>');
        let start = Math.max(yearBE - 6, config.minYear);
        let end = Math.min(yearBE + 6, config.maxYear);
        for (let y = start; y <= end; y++) {
            const c = $(`<div>${y}</div>`);
            if (y === yearBE) c.addClass("active");
            c.on("click", () => {
                yearBE = y;
                view = "day";
                render();
            });
            box.append(c);
        }
        calendar.append(box);
    }

    // ===== INPUT =====
    input.on("input", () => {
        let v = input.val().replace(/\D/g, "").slice(0, 8);
        let d = v.slice(0, 2),
            m = v.slice(2, 4),
            y = v.slice(4);

        if (m && +m > 12) m = "12";

        let maxDay = 31;
        if (m) {
            const mm = +m;
            if ([4, 6, 9, 11].includes(mm)) maxDay = 30;
            else if (mm === 2 && y.length === 4) {
                const yy = +y - 543;
                const leap = (yy % 4 === 0 && yy % 100 !== 0) || yy % 400 === 0;
                maxDay = leap ? 29 : 28;
            }
        }

        if (d && +d > maxDay) d = String(maxDay).padStart(2, "0");
        if (y.length > 4) y = y.slice(0, 4);

        input.val([d, m, y].filter(Boolean).join("/"));
        invalid = false;

        if (d.length < 2 || m.length < 2 || y.length < 4) {
            calendar.hide();
            return;
        }

        const dd = +d,
            mm = +m,
            yy = +y;
        if (yy < config.minYear || yy > config.maxYear || !isValidDate(dd, mm, yy)) {
            invalid = true;
            calendar.hide();
            return;
        }

        month = mm - 1;
        yearBE = yy;
        selected = {
            d: dd,
            m: mm - 1,
            y: yy
        };
        view = "day";
        calendar.show();
        render();
    });

    input.on("click", e => {
        e.stopPropagation();
        if (!config.autoShow || invalid) return;
        if (!input.val()) {
            month = todayMonth;
            yearBE = todayYearBE;
            selected = null;
        }
        calendar.show();
        view = "day";
        render();
    });

    calendar.on("click", e => e.stopPropagation());
    $(document).on("click", () => calendar.hide());

    // ==== SWIPE ====
    let sx = 0,
        sy = 0,
        dx = 0,
        drag = false;

    calendar.on("touchstart", e => {
        if (view !== "day") return;
        if (!$(e.target).closest(".day, .cal-grid").length) return;
        const t = e.originalEvent.touches[0];
        sx = t.clientX;
        sy = t.clientY;
        dx = 0;
        drag = true;
    });

    calendar.on("touchcancel", () => {
        drag = false;
        const g = calendar.find(".cal-grid")[0];
        if (g) g.style.transform = "translateX(0)";
    });

    calendar.on("touchmove", e => {
        if (e.originalEvent.touches.length !== 1) return;
        if (!drag) return;
        const t = e.originalEvent.touches[0];
        dx = t.clientX - sx;

        if (Math.abs(dx) > Math.abs(t.clientY - sy)) {
            e.preventDefault();
            const g = calendar.find(".cal-grid")[0];
            if (g) {
                g.style.transition = "none";
                g.style.transform = `translateX(${dx}px)`;
            }
        }
    });

    calendar.on("touchend", () => {
        if (!drag) return;
        drag = false;

        const g = calendar.find(".cal-grid")[0];
        if (!g) return;

        g.style.transition = "transform .25s ease";

        if (Math.abs(dx) > calendar[0].offsetWidth * 0.25)
            dx < 0 ? navigate(1) : navigate(-1);

        g.style.transform = "translateX(0)";
    });

    render();
}
