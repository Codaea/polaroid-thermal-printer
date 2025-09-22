import sharp from "sharp"

export default defineEventHandler(async (event) => {
    console.log("Print request received")

    const form = await readMultipartFormData(event)

    console.log(form?.map(f => ({ name: f.name, type: f.type })));

    // authenticate token
    const tokenField = form?.find(f => f.name === 'token')
    const token = tokenField?.data.toString()

    if (token != '100') {
        console.log("Bad Token")
       return {"status": "bad auth token"}
    }


    const file = form?.find(f => f.name === 'image')
    if (!file || !file.data) {
        throw new Error('No image file uploaded')
    }

    const resized = await sharp(file.data)
    .rotate() // apply rotation data
    .resize({ fit: "contain", width: 575 }) // 575 is width of thermal printer
    .toFormat('png') // simpleprint api is png only
    .toBuffer()
    const base64 = resized.toString("base64") 
    const resp = await fetch("http://not-artemisia.mermaid-pike.ts.net:8080/print", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            receipt: [
                {
                    type: "image",
                    data: base64,
                    alignment: "center",
                    "dither_mode": "atkinson"
                }
            ]
        })
    })
    const respBody = await resp.text()
    console.log(respBody)
    return {"status": "ok"}
})