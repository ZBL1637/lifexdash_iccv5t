/**
 * 主JavaScript文件 - 人类恒纪元数据新闻网站
 * 负责页面交互、动画效果和数据加载
 */

// 全局变量
let globalData = {};
let currentChapter = 'intro';

// 页面加载完成后初始化
document.addEventListener('DOMContentLoaded', function() {
    console.log('页面加载完成，开始初始化...');
    
    // 初始化导航
    initNavigation();
    
    // 加载数据
    loadAllData().then(() => {
        console.log('数据加载完成');
        
        // 初始化各个章节
        initIntroSection();
        initChapter1Section();
        initScrollytelling();
        initChapterAnimations();
        
        // 初始化滚动监听
        initScrollObserver();
        
        console.log('网站初始化完成');
    }).catch(error => {
        console.error('数据加载失败:', error);
    });
});

/**
 * 初始化导航功能
 */
function initNavigation() {
    const navLinks = document.querySelectorAll('.nav-link');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetId = this.getAttribute('href').substring(1);
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                targetElement.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
                
                // 更新当前章节
                currentChapter = targetId;
                updateActiveNavLink(this);
            }
        });
    });
}

/**
 * 更新活跃的导航链接
 */
function updateActiveNavLink(activeLink) {
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    activeLink.classList.add('active');
}

/**
 * 加载所有数据文件
 */
async function loadAllData() {
    const dataFiles = [
        'global_avg_life_expectancy.csv',
        'life-expectancy.csv',
        'processed_life_expectancy_with_continents.csv',
        'continent_avg_life_expectancy.csv',
        'life_expectancy_gap.csv',
        'china_gdp_per_capita_1978_2012.csv',
        'china_health_expenditure_composition_1990_2012.csv'
    ];
    
    try {
        const promises = dataFiles.map(file => 
            d3.csv(`public/${file}`)
        );
        
        const results = await Promise.all(promises);
        
        // 存储数据到全局对象
        globalData.globalAvg = results[0];
        globalData.lifeExpectancy = results[1];
        globalData.processedData = results[2];
        globalData.continentAvg = results[3];
        globalData.gap = results[4];
        globalData.chinaGDP = results[5];
        globalData.chinaHealthExpenditure = results[6];
        
        // 数据预处理
        preprocessData();
        
        console.log('所有数据加载完成:', globalData);
        
    } catch (error) {
        console.error('数据加载错误:', error);
        throw error;
    }
}

/**
 * 数据预处理
 */
function preprocessData() {
    // 处理全球平均数据
    if (globalData.globalAvg) {
        globalData.globalAvg.forEach(d => {
            d.Year = +d.Year;
            d['Global Average Life Expectancy'] = +d['Global Average Life Expectancy'];
        });
    }
    
    // 处理生命期望数据
    if (globalData.lifeExpectancy) {
        globalData.lifeExpectancy.forEach(d => {
            d.Year = +d.Year;
            d['Period life expectancy at birth'] = +d['Period life expectancy at birth'];
        });
    }
    
    // 处理已处理的数据
    if (globalData.processedData) {
        globalData.processedData.forEach(d => {
            d.Year = +d.Year;
            d['Life Expectancy'] = +d['Life Expectancy'];
        });
    }
    
    // 处理大洲平均数据
    if (globalData.continentAvg) {
        globalData.continentAvg.forEach(d => {
            d.Year = +d.Year;
            d['Continent Average Life Expectancy'] = +d['Continent Average Life Expectancy'];
        });
    }
    
    // 处理差距数据
    if (globalData.gap) {
        globalData.gap.forEach(d => {
            d.Year = +d.Year;
            d['Max Continent LE'] = +d['Max Continent LE'];
            d['Min Continent LE'] = +d['Min Continent LE'];
            d.Gap = +d.Gap;
        });
    }
    
    // 处理中国GDP数据
    if (globalData.chinaGDP) {
        globalData.chinaGDP.forEach(d => {
            d.Year = +d.Year;
            d.GDP_per_capita_USD = +d.GDP_per_capita_USD;
        });
    }
    
    // 处理中国医疗支出数据
    if (globalData.chinaHealthExpenditure) {
        globalData.chinaHealthExpenditure.forEach(d => {
            d.Year = +d.Year;
            d.Gov = +d.Gov;
            d.Social = +d.Social;
            d.OOP = +d.OOP;
        });
    }
    
    console.log('数据预处理完成');
}

/**
 * 初始化引言部分
 */
function initIntroSection() {
    const chartContainer = document.querySelector('#intro-chart');
    if (!chartContainer || !globalData.globalAvg) return;
    
    console.log('初始化引言图表...');
    
    // 创建引言动画图表
    createIntroChart(chartContainer, globalData.globalAvg);
}

/**
 * 初始化第一章（漫长的停滞）图表
 */
function initChapter1Section() {
    const container = document.querySelector('#chapter1-chart');
    if (!container || !globalData.lifeExpectancy) return;

    // 过滤英国数据（1543-1800）
    const ukData = globalData.lifeExpectancy.filter(d => d.Entity === 'United Kingdom');

    // 使用图表模块的绘制函数
    if (typeof window.createChapter1Chart === 'function') {
        window.createChapter1Chart(container, ukData);
    } else {
        console.warn('createChapter1Chart 未找到，跳过第一章图表初始化');
    }
}

/**
 * 创建引言动画图表
 */
function createIntroChart(container, data) {
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    const margin = {top: 20, right: 30, bottom: 40, left: 60};
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom);
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 设置X轴为分段非线性比例尺：1850年之后放大显示
    const [minYear, maxYear] = d3.extent(data, d => d.Year);
    const breakYear = 1850;
    const ancientRatio = 0.35; // 1850年之前占据总宽度的比例
    const xScale = d3.scaleLinear()
        .domain([minYear, breakYear, maxYear])
        .range([0, width * ancientRatio, width]);
    // 自定义刻度，在近代区间增加刻度密度
    const baseTicks = d3.ticks(minYear, maxYear, 10);
    const extraTicks = [breakYear, 1900, 1950, 2000].filter(t => t >= minYear && t <= maxYear);
    const tickValues = Array.from(new Set([...baseTicks, ...extraTicks])).sort((a, b) => a - b);
    
    const yScale = d3.scaleLinear()
        .domain([0, d3.max(data, d => d['Global Average Life Expectancy']) + 5])
        .range([height, 0]);
    
    // 创建线条生成器
    const line = d3.line()
        .x(d => xScale(d.Year))
        .y(d => yScale(d['Global Average Life Expectancy']))
        .curve(d3.curveMonotoneX);
    
    // 添加坐标轴
    g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale).tickValues(tickValues).tickFormat(d3.format("d")))
        .append("text")
        .attr("x", width / 2)
        .attr("y", 35)
        .attr("fill", "#4E443B")
        .style("text-anchor", "middle")
        .text("年份");
    
    g.append("g")
        .call(d3.axisLeft(yScale))
        .append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", -40)
        .attr("x", -height / 2)
        .attr("fill", "#4E443B")
        .style("text-anchor", "middle")
        .text("预期人口寿命（岁）");
    
    // 添加网格线
    g.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale)
            .tickValues(tickValues)
            .tickSize(-height)
            .tickFormat("")
        )
        .style("stroke-dasharray", "3,3")
        .style("opacity", 0.3);
    
    g.append("g")
        .attr("class", "grid")
        .call(d3.axisLeft(yScale)
            .tickSize(-width)
            .tickFormat("")
        )
        .style("stroke-dasharray", "3,3")
        .style("opacity", 0.3);
    
    // 创建路径但不显示
    const path = g.append("path")
        .datum(data)
        .attr("fill", "none")
        .attr("stroke", "#283593")
        .attr("stroke-width", 3)
        .attr("d", line);
    
    // 获取路径总长度
    const totalLength = path.node().getTotalLength();
    
    // 设置初始状态
    path
        .attr("stroke-dasharray", totalLength + " " + totalLength)
        .attr("stroke-dashoffset", totalLength);
    
    // 添加关键事件标记
    const keyEvents = [
        {year: 1949, label: "新中国成立", color: "#C8102E"}
    ];
    
    const eventMarkers = g.selectAll(".event-marker")
        .data(keyEvents.filter(d => d.year >= d3.min(data, d => d.Year) && d.year <= d3.max(data, d => d.Year)))
        .enter().append("g")
        .attr("class", "event-marker")
        .style("opacity", 0);
    
    eventMarkers.append("line")
        .attr("x1", d => xScale(d.year))
        .attr("x2", d => xScale(d.year))
        .attr("y1", 0)
        .attr("y2", height)
        .attr("stroke", d => d.color)
        .attr("stroke-width", 2)
        .attr("stroke-dasharray", "5,5");
    
    eventMarkers.append("text")
        .attr("x", d => xScale(d.year))
        .attr("y", -5)
        .attr("text-anchor", "middle")
        .attr("fill", d => d.color)
        .attr("font-size", "12px")
        .attr("font-weight", "bold")
        .text(d => d.label);

    // 交互：悬停提示、焦点圈与垂直指示线
    const yField = 'Global Average Life Expectancy';
    const sortedData = data.slice().sort((a, b) => a.Year - b.Year);
    const bisectYear = d3.bisector(d => d.Year).left;

    const focus = g.append('g')
        .attr('class', 'focus-group')
        .style('display', 'none');

    focus.append('line')
        .attr('class', 'focus-x-line')
        .attr('y1', 0)
        .attr('y2', height)
        .attr('stroke', '#6D4C41')
        .attr('stroke-width', 1.5)
        .attr('stroke-dasharray', '3,3')
        .style('opacity', 0.7);

    focus.append('circle')
        .attr('class', 'focus-circle')
        .attr('r', 4)
        .attr('fill', '#283593')
        .attr('stroke', '#fff')
        .attr('stroke-width', 1.5);

    // 捕获鼠标事件的透明覆盖层
    g.append('rect')
        .attr('class', 'interaction-overlay')
        .attr('x', 0)
        .attr('y', 0)
        .attr('width', width)
        .attr('height', height)
        .style('fill', 'none')
        .style('pointer-events', 'all')
        .on('mouseenter', () => {
            focus.style('display', null);
        })
        .on('mouseleave', () => {
            focus.style('display', 'none');
            hideTooltip();
        })
        .on('mousemove', (event) => {
            const [mx] = d3.pointer(event, g.node());
            const yearAtMouse = Math.round(xScale.invert(mx));
            let i = bisectYear(sortedData, yearAtMouse);
            if (i <= 0) i = 1;
            if (i >= sortedData.length) i = sortedData.length - 1;
            const d0 = sortedData[i - 1];
            const d1 = sortedData[i];
            const dClosest = (yearAtMouse - d0.Year) > (d1.Year - yearAtMouse) ? d1 : d0;

            const cx = xScale(dClosest.Year);
            const cy = yScale(dClosest[yField]);

            focus.select('.focus-circle')
                .attr('cx', cx)
                .attr('cy', cy);
            focus.select('.focus-x-line')
                .attr('x1', cx)
                .attr('x2', cx);

            const valueFmt = d3.format('.1f')(dClosest[yField]);
            showTooltip(event, `年份：${dClosest.Year}\n全球预期人口寿命：${valueFmt} 岁`);
        });
    
    // 启动动画
    setTimeout(() => {
        startIntroAnimation(path, eventMarkers, totalLength);
    }, 1000);
}

/**
 * 启动引言动画
 */
function startIntroAnimation(path, eventMarkers, totalLength) {
    // 线条绘制动画
    path.transition()
        .duration(8000)
        .ease(d3.easeLinear)
        .attr("stroke-dashoffset", 0)
        .on("end", () => {
            // 动画结束后显示事件标记
            eventMarkers.transition()
                .duration(1000)
                .style("opacity", 1);
            
            // 显示滚动提示
            const scrollIndicator = document.querySelector('.scroll-indicator');
            if (scrollIndicator) {
                scrollIndicator.style.opacity = '1';
            }
        });
}

/**
 * 初始化滚动式叙事
 */
function initScrollytelling() {
    // 仅在第一章存在滚动式叙事时启用（当前已重构为静态叙事）
    const chapter1 = document.querySelector('#chapter1');
    const storySteps = chapter1 ? chapter1.querySelectorAll('.story-step') : [];
    const stickyChart = chapter1 ? chapter1.querySelector('.sticky-chart .chart') : null;
    
    if (!storySteps.length || !stickyChart) return;
    
    console.log('初始化滚动式叙事...');
    
    // 为每个故事步骤添加观察器
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const stepIndex = Array.from(storySteps).indexOf(entry.target);
                updateChapterChart(stickyChart, stepIndex);
            }
        });
    }, {
        threshold: 0.5,
        rootMargin: '-20% 0px -20% 0px'
    });
    
    storySteps.forEach(step => {
        observer.observe(step);
    });
}

/**
 * 更新章节图表
 */
function updateChapterChart(container, stepIndex) {
    console.log(`更新图表，步骤: ${stepIndex}`);
    
    // 根据不同步骤更新图表
    switch(stepIndex) {
        case 0:
            // 显示1543-1800年数据
            createChapter1Chart(container);
            break;
        case 1:
            // 高亮瘟疫时期
            highlightPlagueYears(container);
            break;
        case 2:
            // 显示饥荒影响
            highlightFamineYears(container);
            break;
        default:
            createChapter1Chart(container);
    }
}

/**
 * 创建第一章图表
 */
function createChapter1Chart(container) {
    if (!globalData.globalAvg) return;
    
    // 过滤1543-1800年数据
    const filteredData = globalData.globalAvg.filter(d => d.Year >= 1543 && d.Year <= 1800);
    
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    const margin = {top: 20, right: 30, bottom: 40, left: 60};
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom);
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 设置比例尺
    const xScale = d3.scaleLinear()
        .domain(d3.extent(filteredData, d => d.Year))
        .range([0, width]);
    
    const yScale = d3.scaleLinear()
        .domain([25, 45])
        .range([height, 0]);
    
    // 创建线条生成器
    const line = d3.line()
        .x(d => xScale(d.Year))
        .y(d => yScale(d['Global Average Life Expectancy']))
        .curve(d3.curveMonotoneX);
    
    // 添加坐标轴
    g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale)
            .tickValues([1949, 1955, 1960, 1965, 1970, 1975, 1979])
            .tickFormat(d3.format("d")));
    
    g.append("g")
        .call(d3.axisLeft(yScale));
    
    // 添加线条
    g.append("path")
        .datum(filteredData)
        .attr("fill", "none")
        .attr("stroke", "#B87333")
        .attr("stroke-width", 2)
        .attr("d", line);
    
    // 添加数据点
    g.selectAll(".dot")
        .data(filteredData)
        .enter().append("circle")
        .attr("class", "dot")
        .attr("cx", d => xScale(d.Year))
        .attr("cy", d => yScale(d['Global Average Life Expectancy']))
        .attr("r", 3)
        .attr("fill", "#B87333")
        .on("mouseover", function(event, d) {
            // 显示工具提示
            showTooltip(event, `${d.Year}年: ${d['Global Average Life Expectancy'].toFixed(1)}岁`);
        })
        .on("mouseout", hideTooltip);
}

/**
 * 高亮瘟疫年份
 */
function highlightPlagueYears(container) {
    const plagueYears = [1558, 1665, 1720];
    
    // 重新创建图表
    createChapter1Chart(container);
    
    // 添加高亮效果
    const svg = d3.select(container).select("svg");
    const g = svg.select("g");
    
    const filteredData = globalData.globalAvg.filter(d => d.Year >= 1543 && d.Year <= 1800);
    const xScale = d3.scaleLinear()
        .domain(d3.extent(filteredData, d => d.Year))
        .range([0, container.clientWidth - 90]);
    
    const yScale = d3.scaleLinear()
        .domain([25, 45])
        .range([container.clientHeight - 60, 20]);
    
    // 高亮瘟疫年份
    plagueYears.forEach(year => {
        const dataPoint = filteredData.find(d => Math.abs(d.Year - year) <= 2);
        if (dataPoint) {
            g.append("circle")
                .attr("cx", xScale(dataPoint.Year))
                .attr("cy", yScale(dataPoint['Global Average Life Expectancy']))
                .attr("r", 8)
                .attr("fill", "none")
                .attr("stroke", "#C8102E")
                .attr("stroke-width", 3)
                .style("opacity", 0)
                .transition()
                .duration(1000)
                .style("opacity", 1);
        }
    });
}

/**
 * 高亮饥荒年份
 */
function highlightFamineYears(container) {
    const famineYears = [1728, 1740, 1783];
    
    // 重新创建图表
    createChapter1Chart(container);
    
    // 添加高亮效果
    const svg = d3.select(container).select("svg");
    const g = svg.select("g");
    
    const filteredData = globalData.globalAvg.filter(d => d.Year >= 1543 && d.Year <= 1800);
    const xScale = d3.scaleLinear()
        .domain(d3.extent(filteredData, d => d.Year))
        .range([0, container.clientWidth - 90]);
    
    const yScale = d3.scaleLinear()
        .domain([25, 45])
        .range([container.clientHeight - 60, 20]);
    
    // 高亮饥荒年份
    famineYears.forEach(year => {
        const dataPoint = filteredData.find(d => Math.abs(d.Year - year) <= 2);
        if (dataPoint) {
            g.append("rect")
                .attr("x", xScale(dataPoint.Year) - 10)
                .attr("y", yScale(dataPoint['Global Average Life Expectancy']) - 10)
                .attr("width", 20)
                .attr("height", 20)
                .attr("fill", "rgba(200, 16, 46, 0.3)")
                .attr("stroke", "#C8102E")
                .attr("stroke-width", 2)
                .style("opacity", 0)
                .transition()
                .duration(1000)
                .style("opacity", 1);
        }
    });
}

/**
 * 初始化章节动画
 */
function initChapterAnimations() {
    // 初始化第二章图表
    initChapter2Charts();
    
    // 初始化第三章图表
    initChapter3Charts();
    
    // 初始化第四章图表
    initChapter4Charts();
    
    // 初始化第五章图表
    initChapter5Charts();
    
    // 初始化结论图表
    initConclusionChart();
}

/**
 * 初始化第二章图表
 */
function initChapter2Charts() {
    // 英国工业化进程图表
    const ukIndustrialChart = document.querySelector('#uk-industrial-chart');
    if (ukIndustrialChart) {
        createUKIndustrialChart('uk-industrial-chart');
    }
    
    // 工业化双刃剑图表
    const industrialChart = document.querySelector('#industrial-chart');
    if (industrialChart && globalData.lifeExpectancy) {
        createIndustrialChart(industrialChart);
    }
    
    // 现代性灾难图表
    const disasterChart = document.querySelector('#disaster-chart');
    if (disasterChart && globalData.lifeExpectancy) {
        createDisasterChart(disasterChart);
    }
    
    // 灾难影响图表
    const disasterImpactChart = document.querySelector('#disaster-impact-chart');
    if (disasterImpactChart) {
        createDisasterImpactChart('disaster-impact-chart');
    }
}

/**
 * 创建工业化图表
 */
function createIndustrialChart(container) {
    // 获取英国数据
    const ukData = globalData.lifeExpectancy.filter(d => 
        d.Entity === 'United Kingdom' && d.Year >= 1800 && d.Year <= 1900
    );
    
    if (!ukData.length) return;
    
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    const margin = {top: 20, right: 60, bottom: 40, left: 60};
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom);
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 左Y轴 - 人口寿命
    const yScaleLeft = d3.scaleLinear()
        .domain(d3.extent(ukData, d => d['Period life expectancy at birth']))
        .range([height, 0]);
    
    // 右Y轴 - 工业化指标（模拟数据）
    const yScaleRight = d3.scaleLinear()
        .domain([0, 100])
        .range([height, 0]);
    
    const xScale = d3.scaleLinear()
        .domain(d3.extent(ukData, d => d.Year))
        .range([0, width]);
    
    // 创建线条生成器
    const lifeLine = d3.line()
        .x(d => xScale(d.Year))
        .y(d => yScaleLeft(d['Period life expectancy at birth']))
        .curve(d3.curveMonotoneX);
    
    // 添加坐标轴
    g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale).tickFormat(d3.format("d")));
    
    g.append("g")
        .call(d3.axisLeft(yScaleLeft))
        .append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", -40)
        .attr("x", -height / 2)
        .attr("fill", "#B87333")
        .style("text-anchor", "middle")
        .text("预期人口寿命（岁）");
    
    g.append("g")
        .attr("transform", `translate(${width},0)`)
        .call(d3.axisRight(yScaleRight))
        .append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", 40)
        .attr("x", -height / 2)
        .attr("fill", "#556B2F")
        .style("text-anchor", "middle")
        .text("工业化指标");
    
    // 添加人口寿命线
    g.append("path")
        .datum(ukData)
        .attr("fill", "none")
        .attr("stroke", "#B87333")
        .attr("stroke-width", 3)
        .attr("d", lifeLine);
    
    // 添加工业化指标线（模拟数据）
    const industrialData = ukData.map(d => ({
        Year: d.Year,
        value: Math.min(100, (d.Year - 1800) * 0.8 + Math.random() * 10)
    }));
    
    const industrialLine = d3.line()
        .x(d => xScale(d.Year))
        .y(d => yScaleRight(d.value))
        .curve(d3.curveMonotoneX);
    
    g.append("path")
        .datum(industrialData)
        .attr("fill", "none")
        .attr("stroke", "#556B2F")
        .attr("stroke-width", 3)
        .attr("stroke-dasharray", "5,5")
        .attr("d", industrialLine);
}

/**
 * 创建现代性灾难图表
 */
function createDisasterChart(container) {
    // 获取多国数据
    const countries = ['United States', 'United Kingdom', 'France', 'Germany'];
    const filteredData = globalData.lifeExpectancy.filter(d => 
        countries.includes(d.Entity) && d.Year >= 1900 && d.Year <= 1950
    );
    
    if (!filteredData.length) return;
    
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    const margin = {top: 20, right: 100, bottom: 40, left: 60};
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom);
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 设置比例尺
    const xScale = d3.scaleLinear()
        .domain([1900, 1950])
        .range([0, width]);
    
    const yScale = d3.scaleLinear()
        .domain([30, 75])
        .range([height, 0]);
    
    // 颜色比例尺
    const colorScale = d3.scaleOrdinal()
        .domain(countries)
        .range(['#B87333', '#556B2F', '#283593', '#A0522D']);
    
    // 添加坐标轴
    g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale).tickFormat(d3.format("d")));
    
    g.append("g")
        .call(d3.axisLeft(yScale));
    
    // 添加灾难时期阴影
    const disasters = [
        {start: 1914, end: 1918, label: "第一次世界大战"},
        {start: 1918, end: 1920, label: "西班牙流感"},
        {start: 1939, end: 1945, label: "第二次世界大战"}
    ];
    
    disasters.forEach(disaster => {
        g.append("rect")
            .attr("x", xScale(disaster.start))
            .attr("y", 0)
            .attr("width", xScale(disaster.end) - xScale(disaster.start))
            .attr("height", height)
            .attr("fill", "rgba(200, 16, 46, 0.1)")
            .attr("stroke", "#C8102E")
            .attr("stroke-width", 1)
            .attr("stroke-dasharray", "3,3");
    });
    
    // 为每个国家绘制线条
    countries.forEach(country => {
        const countryData = filteredData.filter(d => d.Entity === country);
        
        if (countryData.length > 0) {
            const line = d3.line()
                .x(d => xScale(d.Year))
                .y(d => yScale(d['Period life expectancy at birth']))
                .curve(d3.curveMonotoneX);
            
            g.append("path")
                .datum(countryData)
                .attr("fill", "none")
                .attr("stroke", colorScale(country))
                .attr("stroke-width", 2)
                .attr("d", line);
        }
    });
    
    // 添加图例
    const legend = g.append("g")
        .attr("transform", `translate(${width + 10}, 20)`);
    
    countries.forEach((country, i) => {
        const legendItem = legend.append("g")
            .attr("transform", `translate(0, ${i * 20})`);
        
        legendItem.append("line")
            .attr("x1", 0)
            .attr("x2", 15)
            .attr("y1", 0)
            .attr("y2", 0)
            .attr("stroke", colorScale(country))
            .attr("stroke-width", 2);
        
        legendItem.append("text")
            .attr("x", 20)
            .attr("y", 0)
            .attr("dy", "0.35em")
            .attr("font-size", "12px")
            .attr("fill", "#4E443B")
            .text(country);
    });
}

/**
 * 初始化第三章图表
 */
function initChapter3Charts() {
    // 苦难基石图表
    const foundationChart = document.querySelector('#chapter3-1-chart');
    if (foundationChart && globalData.lifeExpectancy) {
        createFoundationChart(foundationChart);
    }
    
    // 英国工业革命对比图表
    const ukChart = document.querySelector('#uk-revolution-chart');
    if (ukChart && globalData.lifeExpectancy) {
        createUKRevolutionChart(ukChart);
    }
    
    // 中国健康革命对比图表
    const chinaChart = document.querySelector('#china-revolution-chart');
    if (chinaChart && globalData.lifeExpectancy) {
        createChinaRevolutionChart(chinaChart);
    }
}

/**
 * 创建苦难基石图表 - 1949年各国预期人口寿命对比
 */
function createFoundationChart(container) {
    // 1949年各国数据
    const countries = [
        { entity: 'China', name: '中国' },
        { entity: 'United States', name: '美国' },
        { entity: 'United Kingdom', name: '英国' },
        { entity: 'India', name: '印度' }
    ];
    const data1949 = [];
    
    countries.forEach(country => {
        const countryData = globalData.lifeExpectancy.find(d => 
            d.Entity === country.entity && d.Year === 1949
        );
        if (countryData) {
            data1949.push({
                country: country.name,
                lifeExpectancy: countryData['Period life expectancy at birth']
            });
        }
    });
    
    // 添加世界平均
    const worldAvg1949 = globalData.globalAvg.find(d => d.Year === 1949);
    if (worldAvg1949) {
        data1949.push({
            country: '世界平均',
            lifeExpectancy: worldAvg1949['Global Average Life Expectancy']
        });
    }
    
    if (!data1949.length) return;
    
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    const margin = {top: 20, right: 30, bottom: 60, left: 80};
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom);
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 设置比例尺
    const xScale = d3.scaleLinear()
        .domain([0, d3.max(data1949, d => d.lifeExpectancy) + 5])
        .range([0, width]);
    
    const yScale = d3.scaleBand()
        .domain(data1949.map(d => d.country))
        .range([0, height])
        .padding(0.2);
    
    // 添加坐标轴
    g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale));
    
    g.append("g")
        .call(d3.axisLeft(yScale));
    
    // 添加轴标签
    g.append("text")
        .attr("transform", `translate(${width / 2}, ${height + 40})`)
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .text("预期人口寿命（岁）");
    
    // 创建工具提示
    const tooltip = d3.select("body").append("div")
        .attr("class", "chart-tooltip")
        .style("opacity", 0)
        .style("position", "absolute")
        .style("background", "rgba(0, 0, 0, 0.8)")
        .style("color", "white")
        .style("padding", "10px")
        .style("border-radius", "5px")
        .style("font-size", "12px")
        .style("pointer-events", "none")
        .style("z-index", "1000");
    
    // 添加条形图
    g.selectAll(".bar")
        .data(data1949)
        .enter().append("rect")
        .attr("class", "bar")
        .attr("x", 0)
        .attr("y", d => yScale(d.country))
        .attr("width", 0)
        .attr("height", yScale.bandwidth())
        .attr("fill", d => d.country === '中国' ? '#C8102E' : '#B87333')
        .style("cursor", "pointer")
        .on("mouseover", function(event, d) {
            // 高亮效果
            d3.select(this)
                .transition()
                .duration(200)
                .attr("fill", d => d.country === '中国' ? '#E63946' : '#D4A574')
                .style("stroke", "#333")
                .style("stroke-width", 2);
            
            // 显示工具提示
            tooltip.transition()
                .duration(200)
                .style("opacity", 1);
            
            tooltip.html(`
                <strong>${d.country}</strong><br/>
                预期人口寿命: ${d.lifeExpectancy.toFixed(1)}岁<br/>
                年份: 1949年
            `)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 10) + "px");
        })
        .on("mousemove", function(event) {
            tooltip
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 10) + "px");
        })
        .on("mouseout", function(event, d) {
            // 恢复原始颜色
            d3.select(this)
                .transition()
                .duration(200)
                .attr("fill", d => d.country === '中国' ? '#C8102E' : '#B87333')
                .style("stroke", "none");
            
            // 隐藏工具提示
            tooltip.transition()
                .duration(200)
                .style("opacity", 0);
        })
        .transition()
        .duration(1500)
        .delay((d, i) => i * 200)
        .attr("width", d => xScale(d.lifeExpectancy));
    
    // 添加数值标签
    g.selectAll(".label")
        .data(data1949)
        .enter().append("text")
        .attr("class", "label")
        .attr("x", d => xScale(d.lifeExpectancy) + 5)
        .attr("y", d => yScale(d.country) + yScale.bandwidth() / 2)
        .attr("dy", "0.35em")
        .attr("font-size", "12px")
        .attr("fill", "#4E443B")
        .style("opacity", 0)
        .text(d => `${d.lifeExpectancy.toFixed(1)}岁`)
        .transition()
        .duration(1000)
        .delay(2000)
        .style("opacity", 1);
}

/**
 * 创建伟大加速对比图表
 */
function createAccelerationChart(container) {
    // 获取英国1800-1850和中国1949-1979数据
    const ukData = globalData.lifeExpectancy.filter(d => 
        d.Entity === 'United Kingdom' && d.Year >= 1800 && d.Year <= 1850
    );
    
    const chinaData = globalData.lifeExpectancy.filter(d => 
        d.Entity === 'China' && d.Year >= 1949 && d.Year <= 1979
    );
    
    if (!ukData.length || !chinaData.length) return;
    
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;
    
    // 创建两个并排的图表
    const chartWidth = (containerWidth - 60) / 2;
    const chartHeight = containerHeight - 100;
    const margin = {top: 20, right: 20, bottom: 40, left: 50};
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", containerWidth)
        .attr("height", containerHeight);
    
    // 英国图表
    const ukG = svg.append("g")
        .attr("transform", `translate(${margin.left}, ${margin.top})`);
    
    // 中国图表
    const chinaG = svg.append("g")
        .attr("transform", `translate(${chartWidth + 60}, ${margin.top})`);
    
    // 英国图表比例尺
    const ukXScale = d3.scaleLinear()
        .domain(d3.extent(ukData, d => d.Year))
        .range([0, chartWidth - margin.left - margin.right]);
    
    const ukYScale = d3.scaleLinear()
        .domain(d3.extent(ukData, d => d['Period life expectancy at birth']))
        .range([chartHeight - margin.bottom, 0]);
    
    // 中国图表比例尺
    const chinaXScale = d3.scaleLinear()
        .domain(d3.extent(chinaData, d => d.Year))
        .range([0, chartWidth - margin.left - margin.right]);
    
    const chinaYScale = d3.scaleLinear()
        .domain(d3.extent(chinaData, d => d['Period life expectancy at birth']))
        .range([chartHeight - margin.bottom, 0]);
    
    // 创建线条生成器
    const ukLine = d3.line()
        .x(d => ukXScale(d.Year))
        .y(d => ukYScale(d['Period life expectancy at birth']))
        .curve(d3.curveMonotoneX);
    
    const chinaLine = d3.line()
        .x(d => chinaXScale(d.Year))
        .y(d => chinaYScale(d['Period life expectancy at birth']))
        .curve(d3.curveMonotoneX);
    
    // 添加标题
    ukG.append("text")
        .attr("x", (chartWidth - margin.left - margin.right) / 2)
        .attr("y", -5)
        .attr("text-anchor", "middle")
        .attr("font-size", "16px")
        .attr("font-weight", "bold")
        .attr("fill", "#B87333")
        .text("英国工业革命");
    
    chinaG.append("text")
        .attr("x", (chartWidth - margin.left - margin.right) / 2)
        .attr("y", -5)
        .attr("text-anchor", "middle")
        .attr("font-size", "16px")
        .attr("font-weight", "bold")
        .attr("fill", "#C8102E")
        .text("中国健康革命");
    
    // 添加坐标轴
    ukG.append("g")
        .attr("transform", `translate(0,${chartHeight - margin.bottom})`)
        .call(d3.axisBottom(ukXScale).tickFormat(d3.format("d")));
    
    ukG.append("g")
        .call(d3.axisLeft(ukYScale));
    
    chinaG.append("g")
        .attr("transform", `translate(0,${chartHeight - margin.bottom})`)
        .call(d3.axisBottom(chinaXScale).tickFormat(d3.format("d")));
    
    chinaG.append("g")
        .call(d3.axisLeft(chinaYScale));
    
    // 添加线条
    const ukPath = ukG.append("path")
        .datum(ukData)
        .attr("fill", "none")
        .attr("stroke", "#B87333")
        .attr("stroke-width", 3)
        .attr("d", ukLine);
    
    const chinaPath = chinaG.append("path")
        .datum(chinaData)
        .attr("fill", "none")
        .attr("stroke", "#C8102E")
        .attr("stroke-width", 3)
        .attr("d", chinaLine);
    
    // 计算增长率
    const ukGrowthRate = (ukData[ukData.length - 1]['Period life expectancy at birth'] - ukData[0]['Period life expectancy at birth']) / (ukData[ukData.length - 1].Year - ukData[0].Year);
    const chinaGrowthRate = (chinaData[chinaData.length - 1]['Period life expectancy at birth'] - chinaData[0]['Period life expectancy at birth']) / (chinaData[chinaData.length - 1].Year - chinaData[0].Year);
    
    // 添加增长率标签
    ukG.append("text")
        .attr("x", (chartWidth - margin.left - margin.right) / 2)
        .attr("y", chartHeight - 5)
        .attr("text-anchor", "middle")
        .attr("font-size", "14px")
        .attr("font-weight", "bold")
        .attr("fill", "#B87333")
        .text(`年均增长: ${ukGrowthRate.toFixed(3)}岁`);
    
    chinaG.append("text")
        .attr("x", (chartWidth - margin.left - margin.right) / 2)
        .attr("y", chartHeight - 5)
        .attr("text-anchor", "middle")
        .attr("font-size", "14px")
        .attr("font-weight", "bold")
        .attr("fill", "#C8102E")
        .text(`年均增长: ${chinaGrowthRate.toFixed(3)}岁`);
    
    // 添加VS标识
    svg.append("text")
        .attr("x", containerWidth / 2)
        .attr("y", containerHeight / 2)
        .attr("text-anchor", "middle")
        .attr("font-size", "24px")
        .attr("font-weight", "bold")
        .attr("fill", "#283593")
        .text("VS");
}

/**
 * 创建英国工业革命对比图表
 */
function createUKRevolutionChart(container) {
    // 英国工业革命时期数据 (1800-1850)
    const ukData = globalData.lifeExpectancy
        .filter(d => d.Entity === 'United Kingdom' && d.Year >= 1800 && d.Year <= 1850)
        .map(d => ({
            year: d.Year,
            lifeExpectancy: d['Period life expectancy at birth']
        }));
    
    if (!ukData.length) return;
    
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    const margin = {top: 20, right: 30, bottom: 60, left: 60};
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom);
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 设置比例尺
    const xScale = d3.scaleLinear()
        .domain(d3.extent(ukData, d => d.year))
        .range([0, width]);
    
    const yScale = d3.scaleLinear()
        .domain(d3.extent(ukData, d => d.lifeExpectancy))
        .nice()
        .range([height, 0]);
    
    // 添加坐标轴
    g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale).tickFormat(d3.format("d")));
    
    g.append("g")
        .call(d3.axisLeft(yScale));
    
    // 添加轴标签
    g.append("text")
        .attr("transform", `translate(${width / 2}, ${height + 40})`)
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .text("年份");
    
    g.append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", 0 - margin.left)
        .attr("x", 0 - (height / 2))
        .attr("dy", "1em")
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .text("预期人口寿命（岁）");
    
    // 创建工具提示
    const tooltip = d3.select("body").append("div")
        .attr("class", "chart-tooltip-uk")
        .style("opacity", 0)
        .style("position", "absolute")
        .style("background", "rgba(0, 0, 0, 0.8)")
        .style("color", "white")
        .style("padding", "10px")
        .style("border-radius", "5px")
        .style("font-size", "12px")
        .style("pointer-events", "none")
        .style("z-index", "1000");
    
    // 创建线条生成器
    const line = d3.line()
        .x(d => xScale(d.year))
        .y(d => yScale(d.lifeExpectancy))
        .curve(d3.curveMonotoneX);
    
    // 添加线条
    const path = g.append("path")
        .datum(ukData)
        .attr("fill", "none")
        .attr("stroke", "#1f77b4")
        .attr("stroke-width", 3)
        .attr("d", line);
    
    // 动画效果
    const totalLength = path.node().getTotalLength();
    path
        .attr("stroke-dasharray", totalLength + " " + totalLength)
        .attr("stroke-dashoffset", totalLength)
        .transition()
        .duration(2000)
        .attr("stroke-dashoffset", 0);
    
    // 添加数据点
    g.selectAll(".dot")
        .data(ukData.filter((d, i) => i % 5 === 0)) // 每5年显示一个点
        .enter().append("circle")
        .attr("class", "dot")
        .attr("cx", d => xScale(d.year))
        .attr("cy", d => yScale(d.lifeExpectancy))
        .attr("r", 0)
        .attr("fill", "#1f77b4")
        .style("cursor", "pointer")
        .on("mouseover", function(event, d) {
            // 高亮效果
            d3.select(this)
                .transition()
                .duration(200)
                .attr("r", 8)
                .attr("fill", "#ff7f0e")
                .style("stroke", "#333")
                .style("stroke-width", 2);
            
            // 显示工具提示
            tooltip.transition()
                .duration(200)
                .style("opacity", 1);
            
            tooltip.html(`
                <strong>英国工业革命时期</strong><br/>
                年份: ${d.year}年<br/>
                预期人口寿命: ${d.lifeExpectancy.toFixed(1)}岁
            `)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 10) + "px");
        })
        .on("mousemove", function(event) {
            tooltip
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 10) + "px");
        })
        .on("mouseout", function(event, d) {
            // 恢复原始样式
            d3.select(this)
                .transition()
                .duration(200)
                .attr("r", 4)
                .attr("fill", "#1f77b4")
                .style("stroke", "none");
            
            // 隐藏工具提示
            tooltip.transition()
                .duration(200)
                .style("opacity", 0);
        })
        .transition()
        .duration(1000)
        .delay(2000)
        .attr("r", 4);
    
    // 添加所有数据点的隐形交互区域
    g.selectAll(".invisible-dot")
        .data(ukData)
        .enter().append("circle")
        .attr("class", "invisible-dot")
        .attr("cx", d => xScale(d.year))
        .attr("cy", d => yScale(d.lifeExpectancy))
        .attr("r", 8)
        .attr("fill", "transparent")
        .style("cursor", "pointer")
        .on("mouseover", function(event, d) {
            // 显示临时数据点
            const tempDot = g.append("circle")
                .attr("class", "temp-dot")
                .attr("cx", xScale(d.year))
                .attr("cy", yScale(d.lifeExpectancy))
                .attr("r", 6)
                .attr("fill", "#ff7f0e")
                .style("stroke", "#333")
                .style("stroke-width", 2);
            
            // 显示工具提示
            tooltip.transition()
                .duration(200)
                .style("opacity", 1);
            
            tooltip.html(`
                <strong>英国工业革命时期</strong><br/>
                年份: ${d.year}年<br/>
                预期人口寿命: ${d.lifeExpectancy.toFixed(1)}岁
            `)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 10) + "px");
        })
        .on("mousemove", function(event) {
            tooltip
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 10) + "px");
        })
        .on("mouseout", function() {
            // 移除临时数据点
            g.selectAll(".temp-dot").remove();
            
            // 隐藏工具提示
            tooltip.transition()
                .duration(200)
                .style("opacity", 0);
        });
    
    // 添加标题
    g.append("text")
        .attr("x", width / 2)
        .attr("y", -5)
        .attr("text-anchor", "middle")
        .style("font-size", "14px")
        .style("font-weight", "bold")
        .text("英国工业革命时期 (1800-1850)");
}

/**
 * 创建中国健康革命对比图表
 */
function createChinaRevolutionChart(container) {
    // 中国健康革命时期数据 (1949-1979)
    const chinaData = globalData.lifeExpectancy
        .filter(d => d.Entity === 'China' && d.Year >= 1949 && d.Year <= 1979)
        .map(d => ({
            year: d.Year,
            lifeExpectancy: d['Period life expectancy at birth']
        }));
    
    if (!chinaData.length) return;
    
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    const margin = {top: 20, right: 30, bottom: 60, left: 60};
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom);
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 设置比例尺
    const xScale = d3.scaleLinear()
        .domain(d3.extent(chinaData, d => d.year))
        .range([0, width]);
    
    const yScale = d3.scaleLinear()
        .domain(d3.extent(chinaData, d => d.lifeExpectancy))
        .nice()
        .range([height, 0]);
    
    // 添加坐标轴
    g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale).tickFormat(d3.format("d")));
    
    g.append("g")
        .call(d3.axisLeft(yScale));
    
    // 添加轴标签
    g.append("text")
        .attr("transform", `translate(${width / 2}, ${height + 40})`)
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .text("年份");
    
    g.append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", 0 - margin.left)
        .attr("x", 0 - (height / 2))
        .attr("dy", "1em")
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .text("预期人口寿命（岁）");
    
    // 创建工具提示
    const tooltip = d3.select("body").append("div")
        .attr("class", "chart-tooltip-china")
        .style("opacity", 0)
        .style("position", "absolute")
        .style("background", "rgba(0, 0, 0, 0.8)")
        .style("color", "white")
        .style("padding", "10px")
        .style("border-radius", "5px")
        .style("font-size", "12px")
        .style("pointer-events", "none")
        .style("z-index", "1000");
    
    // 创建线条生成器
    const line = d3.line()
        .x(d => xScale(d.year))
        .y(d => yScale(d.lifeExpectancy))
        .curve(d3.curveMonotoneX);
    
    // 添加线条
    const path = g.append("path")
        .datum(chinaData)
        .attr("fill", "none")
        .attr("stroke", "#C8102E")
        .attr("stroke-width", 3)
        .attr("d", line);
    
    // 动画效果
    const totalLength = path.node().getTotalLength();
    path
        .attr("stroke-dasharray", totalLength + " " + totalLength)
        .attr("stroke-dashoffset", totalLength)
        .transition()
        .duration(2000)
        .attr("stroke-dashoffset", 0);
    
    // 添加数据点
    g.selectAll(".dot")
        .data(chinaData.filter((d, i) => i % 3 === 0)) // 每3年显示一个点
        .enter().append("circle")
        .attr("class", "dot")
        .attr("cx", d => xScale(d.year))
        .attr("cy", d => yScale(d.lifeExpectancy))
        .attr("r", 0)
        .attr("fill", "#C8102E")
        .style("cursor", "pointer")
        .on("mouseover", function(event, d) {
            // 高亮效果
            d3.select(this)
                .transition()
                .duration(200)
                .attr("r", 8)
                .attr("fill", "#E63946")
                .style("stroke", "#333")
                .style("stroke-width", 2);
            
            // 显示工具提示
            tooltip.transition()
                .duration(200)
                .style("opacity", 1);
            
            tooltip.html(`
                <strong>中国健康革命时期</strong><br/>
                年份: ${d.year}年<br/>
                预期人口寿命: ${d.lifeExpectancy.toFixed(1)}岁<br/>
                <em>增长: ${d.year > 1949 ? '+' + (d.lifeExpectancy - chinaData[0].lifeExpectancy).toFixed(1) + '岁' : '基准年'}</em>
            `)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 10) + "px");
        })
        .on("mousemove", function(event) {
            tooltip
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 10) + "px");
        })
        .on("mouseout", function(event, d) {
            // 恢复原始样式
            d3.select(this)
                .transition()
                .duration(200)
                .attr("r", 4)
                .attr("fill", "#C8102E")
                .style("stroke", "none");
            
            // 隐藏工具提示
            tooltip.transition()
                .duration(200)
                .style("opacity", 0);
        })
        .transition()
        .duration(1000)
        .delay(2000)
        .attr("r", 4);
    
    // 添加所有数据点的隐形交互区域
    g.selectAll(".invisible-dot")
        .data(chinaData)
        .enter().append("circle")
        .attr("class", "invisible-dot")
        .attr("cx", d => xScale(d.year))
        .attr("cy", d => yScale(d.lifeExpectancy))
        .attr("r", 8)
        .attr("fill", "transparent")
        .style("cursor", "pointer")
        .on("mouseover", function(event, d) {
            // 显示临时数据点
            const tempDot = g.append("circle")
                .attr("class", "temp-dot")
                .attr("cx", xScale(d.year))
                .attr("cy", yScale(d.lifeExpectancy))
                .attr("r", 6)
                .attr("fill", "#E63946")
                .style("stroke", "#333")
                .style("stroke-width", 2);
            
            // 显示工具提示
            tooltip.transition()
                .duration(200)
                .style("opacity", 1);
            
            tooltip.html(`
                <strong>中国健康革命时期</strong><br/>
                年份: ${d.year}年<br/>
                预期人口寿命: ${d.lifeExpectancy.toFixed(1)}岁<br/>
                <em>增长: ${d.year > 1949 ? '+' + (d.lifeExpectancy - chinaData[0].lifeExpectancy).toFixed(1) + '岁' : '基准年'}</em>
            `)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 10) + "px");
        })
        .on("mousemove", function(event) {
            tooltip
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 10) + "px");
        })
        .on("mouseout", function() {
            // 移除临时数据点
            g.selectAll(".temp-dot").remove();
            
            // 隐藏工具提示
            tooltip.transition()
                .duration(200)
                .style("opacity", 0);
        });
    
    // 添加重要节点标注
    const importantYears = [1949, 1958, 1966, 1976, 1979];
    const importantData = chinaData.filter(d => importantYears.includes(d.year));
    
    g.selectAll(".important-dot")
        .data(importantData)
        .enter().append("circle")
        .attr("class", "important-dot")
        .attr("cx", d => xScale(d.year))
        .attr("cy", d => yScale(d.lifeExpectancy))
        .attr("r", 6)
        .attr("fill", "#FFD700")
        .style("stroke", "#C8102E")
        .style("stroke-width", 2)
        .style("cursor", "pointer")
        .style("opacity", 0)
        .on("mouseover", function(event, d) {
            // 高亮效果
            d3.select(this)
                .transition()
                .duration(200)
                .attr("r", 10)
                .style("stroke-width", 3);
            
            // 显示工具提示
            tooltip.transition()
                .duration(200)
                .style("opacity", 1);
            
            const eventText = d.year === 1949 ? '新中国成立' : 
                             d.year === 1958 ? '大跃进开始' :
                             d.year === 1966 ? '文化大革命开始' :
                             d.year === 1976 ? '文化大革命结束' :
                             d.year === 1979 ? '改革开放前夜' : '';
            
            tooltip.html(`
                <strong>重要历史节点</strong><br/>
                年份: ${d.year}年 (${eventText})<br/>
                预期人口寿命: ${d.lifeExpectancy.toFixed(1)}岁<br/>
                <em>相比1949年: ${d.year > 1949 ? '+' + (d.lifeExpectancy - chinaData[0].lifeExpectancy).toFixed(1) + '岁' : '基准年'}</em>
            `)
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 10) + "px");
        })
        .on("mousemove", function(event) {
            tooltip
                .style("left", (event.pageX + 10) + "px")
                .style("top", (event.pageY - 10) + "px");
        })
        .on("mouseout", function() {
            // 恢复原始样式
            d3.select(this)
                .transition()
                .duration(200)
                .attr("r", 6)
                .style("stroke-width", 2);
            
            // 隐藏工具提示
            tooltip.transition()
                .duration(200)
                .style("opacity", 0);
        })
        .transition()
        .duration(1000)
        .delay(3000)
        .style("opacity", 1);
    
    // 添加标题
    g.append("text")
        .attr("x", width / 2)
        .attr("y", -5)
        .attr("text-anchor", "middle")
        .style("font-size", "14px")
        .style("font-weight", "bold")
        .text("中国健康革命时期 (1949-1979)");
}

/**
 * 初始化第四章图表
 */
function initChapter4Charts() {
    // 增长与健康红利图表
    const growthHealthChart = document.querySelector('#growth-health-chart');
    if (growthHealthChart) {
        createGrowthHealthChart(growthHealthChart);
    }
    
    // 医疗支出图表
    const spendingChart = document.querySelector('#spending-chart');
    if (spendingChart) {
        createSpendingChart(spendingChart);
    }
}

/**
 * 创建世界地图（简化版）
 */
/**
 * 创建第四章的世界地图
 */
function createWorldMap(container) {
    // 已移除：地图图表逻辑不再使用
    return;
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    const width = container.clientWidth;
    const height = container.clientHeight;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width)
        .attr("height", height);
    
    // 模拟世界各国预期人口寿命数据（1980-2012）
    const worldData = [
        {name: "中国", x: width * 0.7, y: height * 0.4, life1980: 67.8, life2012: 75.4, color: "#C8102E"},
        {name: "美国", x: width * 0.2, y: height * 0.3, life1980: 73.7, life2012: 78.8, color: "#4169E1"},
        {name: "日本", x: width * 0.8, y: height * 0.35, life1980: 76.1, life2012: 83.6, color: "#FF6347"},
        {name: "德国", x: width * 0.45, y: height * 0.25, life1980: 72.9, life2012: 80.6, color: "#32CD32"},
        {name: "印度", x: width * 0.65, y: height * 0.5, life1980: 54.2, life2012: 66.8, color: "#FF8C00"},
        {name: "巴西", x: width * 0.3, y: height * 0.6, life1980: 62.5, life2012: 73.9, color: "#9370DB"},
        {name: "俄罗斯", x: width * 0.55, y: height * 0.2, life1980: 67.5, life2012: 70.2, color: "#20B2AA"},
        {name: "南非", x: width * 0.5, y: height * 0.75, life1980: 60.4, life2012: 57.2, color: "#DC143C"}
    ];
    
    // 获取时间滑块
    const timeSlider = document.querySelector('#time-slider');
    const currentYearSpan = document.querySelector('#current-year');
    
    // 创建国家圆圈
    const countries = svg.selectAll(".country-circle")
        .data(worldData)
        .enter().append("g")
        .attr("class", "country-group");
    
    // 添加圆圈
    const circles = countries.append("circle")
        .attr("class", "country-circle")
        .attr("cx", d => d.x)
        .attr("cy", d => d.y)
        .attr("r", 15)
        .attr("fill", d => d.color)
        .attr("stroke", "#fff")
        .attr("stroke-width", 2)
        .style("cursor", "pointer")
        .on("mouseover", function(event, d) {
            const year = timeSlider ? +timeSlider.value : 1980;
            const currentLife = d.life1980 + (d.life2012 - d.life1980) * (year - 1980) / 32;
            showTooltip(event, `${d.name}: ${currentLife.toFixed(1)}岁 (${year}年)`);
            
            // 高亮效果
            d3.select(this)
                .transition()
                .duration(200)
                .attr("r", 20)
                .attr("stroke-width", 3);
        })
        .on("mouseout", function() {
            hideTooltip();
            
            // 恢复原状
            d3.select(this)
                .transition()
                .duration(200)
                .attr("r", 15)
                .attr("stroke-width", 2);
        });
    
    // 添加国家标签
    countries.append("text")
        .attr("class", "country-label")
        .attr("x", d => d.x)
        .attr("y", d => d.y + 25)
        .attr("text-anchor", "middle")
        .style("font-size", "11px")
        .style("font-weight", "bold")
        .style("fill", "#4E443B")
        .text(d => d.name);
    
    // 更新地图可视化函数
    function updateMapVisualization(year) {
        circles.transition()
            .duration(500)
            .attr("r", d => {
                const currentLife = d.life1980 + (d.life2012 - d.life1980) * (year - 1980) / 32;
                // 根据预期人口寿命调整圆圈大小
                return Math.max(8, Math.min(25, currentLife / 3));
            })
            .attr("opacity", d => {
                const currentLife = d.life1980 + (d.life2012 - d.life1980) * (year - 1980) / 32;
                // 根据预期人口寿命调整透明度
                return Math.max(0.5, Math.min(1, currentLife / 80));
            });
    }
    
    // 监听时间滑块变化
    if (timeSlider) {
        timeSlider.addEventListener('input', function() {
            const year = +this.value;
            if (currentYearSpan) {
                currentYearSpan.textContent = year;
            }
            updateMapVisualization(year);
        });
    }
    
    // 添加图例
    const legend = svg.append("g")
        .attr("class", "map-legend")
        .attr("transform", `translate(20, ${height - 80})`);
    
    legend.append("text")
        .attr("x", 0)
        .attr("y", 0)
        .style("font-size", "12px")
        .style("font-weight", "bold")
        .style("fill", "#4E443B")
        .text("圆圈大小 = 预期人口寿命");
    
    legend.append("text")
        .attr("x", 0)
        .attr("y", 15)
        .style("font-size", "10px")
        .style("fill", "#666")
        .text("拖动时间滑块查看变化");
    
    // 初始化
    updateMapVisualization(1980);
}

/**
 * 创建增长与健康红利双轴图表
 */
function createGrowthHealthChart(container) {
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    // 获取中国预期人口寿命数据（1978-2012）
    const chinaLifeData = globalData.lifeExpectancy
        .filter(d => d.Entity === 'China' && d.Year >= 1978 && d.Year <= 2012)
        .map(d => ({
            year: d.Year,
            life: d['Period life expectancy at birth']
        }));
    
    // 获取中国GDP数据
    const chinaGDPData = globalData.chinaGDP || [];
    
    // 合并数据（内连接）
    const combinedData = chinaLifeData.map(lifeItem => {
        const gdpItem = chinaGDPData.find(g => g.Year === lifeItem.year);
        return gdpItem ? {
            year: lifeItem.year,
            life: lifeItem.life,
            gdp: gdpItem.GDP_per_capita_USD
        } : null;
    }).filter(d => d !== null);
    
    if (combinedData.length === 0) {
        console.warn('没有找到匹配的中国预期人口寿命和GDP数据');
        return;
    }
    
    // 政策标记
    const policyMarkers = [
        {year: 1978, label: "改革开放"},
        {year: 1998, label: "城镇职工医保"},
        {year: 2003, label: "新农合"},
        {year: 2009, label: "新医改启动"}
    ];
    
    const margin = {top: 20, right: 80, bottom: 60, left: 80};
    const width = container.clientWidth - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .attr("viewBox", `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
        .attr("preserveAspectRatio", "xMidYMid meet");
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 创建比例尺
    const xScale = d3.scaleLinear()
        .domain([1978, 2012])
        .range([0, width]);
    
    // 左轴：预期人口寿命
    const yScaleLeft = d3.scaleLinear()
        .domain(d3.extent(combinedData, d => d.life))
        .nice()
        .range([height, 0]);
    
    // 右轴：GDP（对数比例尺）
    const yScaleRight = d3.scaleLog()
        .domain(d3.extent(combinedData, d => d.gdp))
        .nice()
        .range([height, 0]);
    
    // 创建线条生成器
    const lifeLine = d3.line()
        .x(d => xScale(d.year))
        .y(d => yScaleLeft(d.life))
        .curve(d3.curveMonotoneX);
    
    const gdpLine = d3.line()
        .x(d => xScale(d.year))
        .y(d => yScaleRight(d.gdp))
        .curve(d3.curveMonotoneX);
    
    // 添加坐标轴
    const xAxis = g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale)
            .tickValues([1978, 1985, 1995, 2003, 2009, 2012])
            .tickFormat(d3.format('d')));
    
    const yAxisLeft = g.append("g")
        .call(d3.axisLeft(yScaleLeft));
    
    const yAxisRight = g.append("g")
        .attr("transform", `translate(${width},0)`)
        .call(d3.axisRight(yScaleRight));
    
    // 添加轴标签
    g.append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", 0 - margin.left)
        .attr("x", 0 - (height / 2))
        .attr("dy", "1em")
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#C8102E")
        .text("预期人口寿命（岁）");
    
    g.append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", width + margin.right - 10)
        .attr("x", 0 - (height / 2))
        .attr("dy", "1em")
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#4169E1")
        .text("人均GDP（美元）");
    
    g.append("text")
        .attr("transform", `translate(${width / 2}, ${height + 40})`)
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#4E443B")
        .text("年份");
    
    // 添加网格线
    g.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale)
            .tickSize(-height)
            .tickFormat("")
        )
        .style("stroke-dasharray", "3,3")
        .style("opacity", 0.2);
    
    // 添加预期人口寿命线条（带动画）
    const lifePathElement = g.append("path")
        .datum(combinedData)
        .attr("fill", "none")
        .attr("stroke", "#C8102E")
        .attr("stroke-width", 3)
        .attr("d", lifeLine);
    
    // 添加GDP线条（带动画）
    const gdpPathElement = g.append("path")
        .datum(combinedData)
        .attr("fill", "none")
        .attr("stroke", "#4169E1")
        .attr("stroke-width", 3)
        .attr("d", gdpLine);
    
    // 线条绘制动画
    const lifePathLength = lifePathElement.node().getTotalLength();
    const gdpPathLength = gdpPathElement.node().getTotalLength();
    
    lifePathElement
        .attr("stroke-dasharray", lifePathLength + " " + lifePathLength)
        .attr("stroke-dashoffset", lifePathLength)
        .transition()
        .duration(2000)
        .ease(d3.easeLinear)
        .attr("stroke-dashoffset", 0);
    
    gdpPathElement
        .attr("stroke-dasharray", gdpPathLength + " " + gdpPathLength)
        .attr("stroke-dashoffset", gdpPathLength)
        .transition()
        .duration(2000)
        .delay(500)
        .ease(d3.easeLinear)
        .attr("stroke-dashoffset", 0);
    
    // 添加数据点
    g.selectAll(".life-dot")
        .data(combinedData)
        .enter().append("circle")
        .attr("class", "life-dot")
        .attr("cx", d => xScale(d.year))
        .attr("cy", d => yScaleLeft(d.life))
        .attr("r", 3)
        .attr("fill", "#C8102E")
        .style("opacity", 0)
        .transition()
        .delay(2000)
        .duration(500)
        .style("opacity", 1);
    
    g.selectAll(".gdp-dot")
        .data(combinedData)
        .enter().append("circle")
        .attr("class", "gdp-dot")
        .attr("cx", d => xScale(d.year))
        .attr("cy", d => yScaleRight(d.gdp))
        .attr("r", 3)
        .attr("fill", "#4169E1")
        .style("opacity", 0)
        .transition()
        .delay(2500)
        .duration(500)
        .style("opacity", 1);
    
    // 添加政策标记
    policyMarkers.forEach((policy, i) => {
        if (policy.year >= 1978 && policy.year <= 2012) {
            const x = xScale(policy.year);
            
            // 竖线
            g.append("line")
                .attr("x1", x)
                .attr("x2", x)
                .attr("y1", 0)
                .attr("y2", height)
                .attr("stroke", "#666")
                .attr("stroke-width", 1)
                .attr("stroke-dasharray", "5,5")
                .style("opacity", 0)
                .transition()
                .delay(3000 + i * 200)
                .duration(500)
                .style("opacity", 0.7);
            
            // 标签
            g.append("text")
                .attr("x", x)
                .attr("y", -5)
                .attr("text-anchor", "middle")
                .attr("font-size", "10px")
                .attr("fill", "#666")
                .style("font-weight", "bold")
                .style("opacity", 0)
                .text(policy.label)
                .transition()
                .delay(3000 + i * 200)
                .duration(500)
                .style("opacity", 1);
        }
    });
    
    // 添加图例
    const legend = g.append("g")
        .attr("transform", `translate(${width - 150}, 20)`);
    
    const legendItems = [
        {label: "预期人口寿命", color: "#C8102E"},
        {label: "人均GDP", color: "#4169E1"}
    ];
    
    legendItems.forEach((item, i) => {
        const legendItem = legend.append("g")
            .attr("transform", `translate(0, ${i * 20})`);
        
        legendItem.append("line")
            .attr("x1", 0)
            .attr("x2", 20)
            .attr("y1", 0)
            .attr("y2", 0)
            .attr("stroke", item.color)
            .attr("stroke-width", 3);
        
        legendItem.append("text")
            .attr("x", 25)
            .attr("y", 4)
            .attr("font-size", "12px")
            .attr("fill", "#4E443B")
            .text(item.label);
    });
    
    // 添加交互式工具提示
    const tooltip = d3.select("body").append("div")
        .attr("class", "tooltip")
        .style("opacity", 0)
        .style("position", "absolute")
        .style("background", "rgba(0, 0, 0, 0.8)")
        .style("color", "white")
        .style("padding", "8px")
        .style("border-radius", "4px")
        .style("font-size", "12px")
        .style("pointer-events", "none");
    
    // 添加鼠标交互区域
    g.append("rect")
        .attr("width", width)
        .attr("height", height)
        .attr("fill", "none")
        .attr("pointer-events", "all")
        .on("mousemove", function(event) {
            const [mouseX] = d3.pointer(event);
            const year = Math.round(xScale.invert(mouseX));
            const dataPoint = combinedData.find(d => d.year === year);
            
            if (dataPoint) {
                tooltip.transition()
                    .duration(200)
                    .style("opacity", .9);
                tooltip.html(`
                    <strong>${year}年</strong><br/>
                    预期人口寿命: ${dataPoint.life.toFixed(1)}岁<br/>
                    人均GDP: $${dataPoint.gdp.toLocaleString()}
                `)
                    .style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 28) + "px");
                
                // 高亮数据点
                g.selectAll(".highlight-dot").remove();
                g.append("circle")
                    .attr("class", "highlight-dot")
                    .attr("cx", xScale(dataPoint.year))
                    .attr("cy", yScaleLeft(dataPoint.life))
                    .attr("r", 6)
                    .attr("fill", "none")
                    .attr("stroke", "#C8102E")
                    .attr("stroke-width", 2);
                
                g.append("circle")
                    .attr("class", "highlight-dot")
                    .attr("cx", xScale(dataPoint.year))
                    .attr("cy", yScaleRight(dataPoint.gdp))
                    .attr("r", 6)
                    .attr("fill", "none")
                    .attr("stroke", "#4169E1")
                    .attr("stroke-width", 2);
            }
        })
        .on("mouseout", function() {
            tooltip.transition()
                .duration(500)
                .style("opacity", 0);
            g.selectAll(".highlight-dot").remove();
        });
}

/**
 * 创建医疗支出图表
 */
/**
 * 创建医疗支出结构图表
 */
function createSpendingChart(container) {
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    // 获取中国医疗支出数据
    const spendingData = globalData.chinaHealthExpenditure || [];
    
    if (spendingData.length === 0) {
        console.warn('没有找到中国医疗支出数据');
        return;
    }
    
    // 转换数据格式，确保百分比总和为100
    const processedData = spendingData.map(d => {
        const total = d.Gov + d.Social + d.OOP;
        return {
            year: d.Year,
            Gov: (d.Gov / total) * 100,
            Social: (d.Social / total) * 100,
            OOP: (d.OOP / total) * 100
        };
    });
    
    const margin = {top: 20, right: 120, bottom: 60, left: 60};
    const width = container.clientWidth - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom)
        .attr("viewBox", `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
        .attr("preserveAspectRatio", "xMidYMid meet");
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 创建比例尺
    const xScale = d3.scaleLinear()
        .domain(d3.extent(processedData, d => d.year))
        .range([0, width]);
    
    const yScale = d3.scaleLinear()
        .domain([0, 100])
        .range([height, 0]);
    
    // 堆叠数据
    const stack = d3.stack()
        .keys(['Gov', 'Social', 'OOP']);
    
    const stackedData = stack(processedData);
    
    // 颜色比例尺 - Gov #2E8B57, Social #8A2BE2, OOP #FF8C00
    const colorScale = d3.scaleOrdinal()
        .domain(['Gov', 'Social', 'OOP'])
        .range(['#2E8B57', '#8A2BE2', '#FF8C00']);
    
    // 添加坐标轴
    const xAxis = g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale)
            .tickFormat(d3.format("d"))
            .ticks(Math.min(processedData.length, 8)));
    
    const yAxis = g.append("g")
        .call(d3.axisLeft(yScale)
            .tickFormat(d => d + "%"));
    
    // 添加轴标签
    g.append("text")
        .attr("transform", "rotate(-90)")
        .attr("y", 0 - margin.left)
        .attr("x", 0 - (height / 2))
        .attr("dy", "1em")
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#4E443B")
        .text("支出占比（%）");
    
    g.append("text")
        .attr("transform", `translate(${width / 2}, ${height + 40})`)
        .style("text-anchor", "middle")
        .style("font-size", "12px")
        .style("fill", "#4E443B")
        .text("年份");
    
    // 添加网格线
    g.append("g")
        .attr("class", "grid")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale)
            .tickSize(-height)
            .tickFormat("")
        )
        .style("stroke-dasharray", "3,3")
        .style("opacity", 0.2);
    
    g.append("g")
        .attr("class", "grid")
        .call(d3.axisLeft(yScale)
            .tickSize(-width)
            .tickFormat("")
        )
        .style("stroke-dasharray", "3,3")
        .style("opacity", 0.2);
    
    // 创建面积生成器
    const area = d3.area()
        .x(d => xScale(d.data.year))
        .y0(d => yScale(d[0]))
        .y1(d => yScale(d[1]))
        .curve(d3.curveMonotoneX);
    
    // 添加堆叠面积（带动画）
    const areas = g.selectAll(".area")
        .data(stackedData)
        .enter().append("path")
        .attr("class", "area")
        .attr("fill", d => colorScale(d.key))
        .attr("opacity", 0.8)
        .attr("d", area)
        .style("opacity", 0);
    
    // 面积动画
    areas.transition()
        .duration(1500)
        .delay((d, i) => i * 300)
        .style("opacity", 0.8);
    
    // 添加2009年新医改标记
    const reformYear = 2009;
    if (processedData.some(d => d.year === reformYear)) {
        const x = xScale(reformYear);
        
        // 竖线
        g.append("line")
            .attr("x1", x)
            .attr("x2", x)
            .attr("y1", 0)
            .attr("y2", height)
            .attr("stroke", "#d62728")
            .attr("stroke-width", 2)
            .attr("stroke-dasharray", "5,5")
            .style("opacity", 0)
            .transition()
            .delay(2000)
            .duration(500)
            .style("opacity", 0.8);
        
        // 标签
        g.append("text")
            .attr("x", x + 5)
            .attr("y", 20)
            .attr("font-size", "11px")
            .attr("fill", "#d62728")
            .style("font-weight", "bold")
            .style("opacity", 0)
            .text("新医改启动")
            .transition()
            .delay(2000)
            .duration(500)
            .style("opacity", 1);
    }
    
    // 添加OOP下降趋势注解
    const oopData2009 = processedData.find(d => d.year === 2009);
    const oopData2012 = processedData.find(d => d.year === 2012);
    
    if (oopData2009 && oopData2012) {
        const x1 = xScale(2009);
        const x2 = xScale(2012);
        const y1 = yScale(100 - oopData2009.OOP / 2); // OOP层的中间位置
        const y2 = yScale(100 - oopData2012.OOP / 2);
        
        // 箭头指示OOP下降
        g.append("path")
            .attr("d", `M ${x1 + 20} ${y1} L ${x2 - 20} ${y2}`)
            .attr("stroke", "#FF8C00")
            .attr("stroke-width", 2)
            .attr("fill", "none")
            .attr("marker-end", "url(#arrowhead)")
            .style("opacity", 0)
            .transition()
            .delay(2500)
            .duration(500)
            .style("opacity", 0.8);
        
        // 定义箭头标记
        svg.append("defs").append("marker")
            .attr("id", "arrowhead")
            .attr("viewBox", "0 -5 10 10")
            .attr("refX", 8)
            .attr("refY", 0)
            .attr("markerWidth", 6)
            .attr("markerHeight", 6)
            .attr("orient", "auto")
            .append("path")
            .attr("d", "M0,-5L10,0L0,5")
            .attr("fill", "#FF8C00");
        
        // 注解文字
        g.append("text")
            .attr("x", (x1 + x2) / 2)
            .attr("y", (y1 + y2) / 2 - 10)
            .attr("text-anchor", "middle")
            .attr("font-size", "10px")
            .attr("fill", "#000000")
            .style("font-weight", "bold")
            .style("opacity", 0)
            .text("个人支付占比下降")
            .transition()
            .delay(2500)
            .duration(500)
            .style("opacity", 1);
    }
    
    // 添加图例
    const legend = g.append("g")
        .attr("transform", `translate(${width + 20}, 20)`);
    
    const legendItems = [
        {key: 'Gov', label: '政府支出', color: '#2E8B57'},
        {key: 'Social', label: '社会支出', color: '#8A2BE2'},
        {key: 'OOP', label: '个人支付', color: '#FF8C00'}
    ];
    
    legendItems.forEach((item, i) => {
        const legendItem = legend.append("g")
            .attr("transform", `translate(0, ${i * 25})`)
            .style("cursor", "pointer");
        
        legendItem.append("rect")
            .attr("width", 18)
            .attr("height", 18)
            .attr("fill", item.color)
            .attr("opacity", 0.8);
        
        legendItem.append("text")
            .attr("x", 25)
            .attr("y", 14)
            .attr("font-size", "12px")
            .attr("fill", "#4E443B")
            .text(item.label);
        
        // 图例交互
        legendItem
            .on("mouseover", function() {
                // 高亮对应的面积
                g.selectAll(".area")
                    .style("opacity", d => d.key === item.key ? 1 : 0.3);
            })
            .on("mouseout", function() {
                // 恢复所有面积的透明度
                g.selectAll(".area")
                    .style("opacity", 0.8);
            });
    });
    
    // 添加交互式工具提示
    const tooltip = d3.select("body").append("div")
        .attr("class", "spending-tooltip")
        .style("opacity", 0)
        .style("position", "absolute")
        .style("background", "rgba(0, 0, 0, 0.8)")
        .style("color", "white")
        .style("padding", "8px")
        .style("border-radius", "4px")
        .style("font-size", "12px")
        .style("pointer-events", "none");
    
    // 添加鼠标交互区域
    g.append("rect")
        .attr("width", width)
        .attr("height", height)
        .attr("fill", "none")
        .attr("pointer-events", "all")
        .on("mousemove", function(event) {
            const [mouseX] = d3.pointer(event);
            const year = Math.round(xScale.invert(mouseX));
            const dataPoint = processedData.find(d => d.year === year);
            
            if (dataPoint) {
                tooltip.transition()
                    .duration(200)
                    .style("opacity", .9);
                tooltip.html(`
                    <strong>${year}年医疗支出结构</strong><br/>
                    政府支出: ${dataPoint.Gov.toFixed(1)}%<br/>
                    社会支出: ${dataPoint.Social.toFixed(1)}%<br/>
                    个人支付: ${dataPoint.OOP.toFixed(1)}%
                `)
                    .style("left", (event.pageX + 10) + "px")
                    .style("top", (event.pageY - 28) + "px");
            }
        })
        .on("mouseout", function() {
            tooltip.transition()
                .duration(500)
                .style("opacity", 0);
        });
}

/**
 * 初始化第五章图表
 */
function initChapter5Charts() {
    // 健康目标进度
    initHealthGoals();
    
    // 最终仪表盘
    initFinalDashboard();
    
    // 健康预期人口寿命图表（初始化为世界平均对比）
    createHALEChart();
    updateHALEChart('world');

    // 精准扶贫趋势图
    const povertyTrend = document.querySelector('#poverty-trend-chart');
    if (povertyTrend) {
        createPovertyTrendChart(povertyTrend);
    }
}

/**
 * 初始化健康目标
 */
/**
 * 初始化健康目标进度圆环
 */
function initHealthGoals() {
    const progressCircles = document.querySelectorAll('.progress-circle');
    
    progressCircles.forEach((circle, index) => {
        const progress = circle.getAttribute('data-progress');
        if (progress) {
            // 清空现有内容
            circle.innerHTML = '';
            
            // 创建SVG圆环
            const size = 80;
            const strokeWidth = 8;
            const radius = (size - strokeWidth) / 2;
            const circumference = radius * 2 * Math.PI;
            
            const svg = d3.select(circle)
                .append('svg')
                .attr('width', size)
                .attr('height', size)
                .style('position', 'absolute')
                .style('top', '0')
                .style('left', '0');
            
            // 背景圆环
            svg.append('circle')
                .attr('cx', size / 2)
                .attr('cy', size / 2)
                .attr('r', radius)
                .attr('fill', 'none')
                .attr('stroke', '#e6e6e6')
                .attr('stroke-width', strokeWidth);
            
            // 进度圆环
            const progressCircle = svg.append('circle')
                .attr('cx', size / 2)
                .attr('cy', size / 2)
                .attr('r', radius)
                .attr('fill', 'none')
                .attr('stroke', '#C8102E')
                .attr('stroke-width', strokeWidth)
                .attr('stroke-linecap', 'round')
                .attr('stroke-dasharray', circumference)
                .attr('stroke-dashoffset', circumference)
                .attr('transform', `rotate(-90 ${size/2} ${size/2})`);
            
            // 添加进度文字容器
            const textContainer = d3.select(circle)
                .append('div')
                .style('position', 'absolute')
                .style('top', '50%')
                .style('left', '50%')
                .style('transform', 'translate(-50%, -50%)')
                .style('z-index', '10')
                .style('font-size', '14px')
                .style('font-weight', 'bold')
                .style('color', '#C8102E')
                .text(progress + '%');
            
            // 动画效果
            const offset = circumference - (progress / 100) * circumference;
            progressCircle
                .transition()
                .duration(1500)
                .delay(index * 200)
                .attr('stroke-dashoffset', offset);
        }
    });
}

/**
 * 初始化最终仪表盘
 */
function initFinalDashboard() {
    const comparisonSelect = document.querySelector('#comparison-select');
    if (comparisonSelect) {
        comparisonSelect.addEventListener('change', updateDashboard);
        updateDashboard(); // 初始化
    }
}

/**
 * 更新仪表盘
 */
function updateDashboard() {
    const selectedComparison = document.querySelector('#comparison-select').value;
    
    // 计算双方可用的最新年份（取交集的最大年份）
    const chinaYears = globalData.lifeExpectancy
        .filter(d => d.Entity === 'China')
        .map(d => d.Year);
    const chinaMaxYear = d3.max(chinaYears);
    
    let comparisonData;
    let comparisonName;
    let comparisonMaxYear = chinaMaxYear;
    
    switch(selectedComparison) {
        case 'usa':
            const usaYears = globalData.lifeExpectancy
                .filter(d => d.Entity === 'United States')
                .map(d => d.Year);
            comparisonMaxYear = d3.max(usaYears);
            comparisonName = '美国';
            break;
        case 'world':
            const worldYears = globalData.globalAvg.map(d => d.Year);
            comparisonMaxYear = d3.max(worldYears);
            comparisonName = '世界平均';
            break;
        case 'high-income':
            // 模拟高收入国家平均数据
            comparisonData = {
                'Period life expectancy at birth': 80.5,
                'Global Average Life Expectancy': 80.5
            };
            comparisonName = '高收入国家平均';
            break;
    }
    
    const latestYear = Math.min(chinaMaxYear || 2021, comparisonMaxYear || chinaMaxYear || 2021);
    const chinaLatest = globalData.lifeExpectancy.find(d => d.Entity === 'China' && d.Year === latestYear);
    
    // 为非模拟的比较对象取同年数据
    if (!comparisonData) {
        if (selectedComparison === 'usa') {
            comparisonData = globalData.lifeExpectancy.find(d => d.Entity === 'United States' && d.Year === latestYear);
        } else if (selectedComparison === 'world') {
            comparisonData = globalData.globalAvg.find(d => d.Year === latestYear);
        }
    }
    
    if (chinaLatest && comparisonData) {
        const chinaLE = chinaLatest['Period life expectancy at birth'];
        const comparisonLE = comparisonData['Period life expectancy at birth'] || comparisonData['Global Average Life Expectancy'];
        
        // 更新数字显示
        const chinaElement = document.querySelector('#china-current');
        const comparisonElement = document.querySelector('#comparison-current');
        const countryElement = document.querySelector('#comparison-country');
        
        if (chinaElement) chinaElement.textContent = chinaLE.toFixed(1);
        if (comparisonElement) comparisonElement.textContent = comparisonLE.toFixed(1);
        if (countryElement) countryElement.textContent = comparisonName;
        
        // 差值徽章显示
        const chinaNumberItem = document.querySelector('.number-item.china');
        if (chinaNumberItem) {
            let badge = chinaNumberItem.querySelector('.delta-badge');
            const diff = +(chinaLE - comparisonLE).toFixed(1);
            const text = `${diff > 0 ? '+' : ''}${diff}年`;
            if (!badge) {
                badge = document.createElement('span');
                badge.className = 'delta-badge';
                chinaNumberItem.querySelector('#china-current')?.after(badge);
            }
            badge.textContent = text;
            badge.classList.remove('positive', 'negative');
            badge.classList.add(diff >= 0 ? 'positive' : 'negative');
        }
        
        // 更新结论文字
        const difference = chinaLE - comparisonLE;
        const conclusionText = difference > 0 
            ? `${latestYear}年，中国人均预期人口寿命已超越${comparisonName}${difference.toFixed(1)}岁`
            : `${latestYear}年，中国人均预期人口寿命比${comparisonName}低${Math.abs(difference).toFixed(1)}岁`;
        
        const conclusionElement = document.querySelector('#conclusion-text');
        if (conclusionElement) {
            conclusionElement.textContent = conclusionText;
        }
        
        // 更新趋势与HALE图表
        updateTrendChart(selectedComparison);
        updateHALEChart(selectedComparison);
    }
}

/**
 * 更新趋势图表
 */
function updateTrendChart(comparison) {
    const trendChart = document.querySelector('#trend-chart');
    if (!trendChart) return;
    
    // 获取2000年以来的数据
    const chinaData = globalData.lifeExpectancy.filter(d => 
        d.Entity === 'China' && d.Year >= 2000
    );
    
    let comparisonData;
    switch(comparison) {
        case 'usa':
            comparisonData = globalData.lifeExpectancy.filter(d => 
                d.Entity === 'United States' && d.Year >= 2000
            );
            break;
        case 'world':
            comparisonData = globalData.globalAvg.filter(d => d.Year >= 2000);
            break;
        case 'high-income':
            // 模拟高收入国家数据
            comparisonData = chinaData.map(d => ({
                Year: d.Year,
                'Period life expectancy at birth': 75 + (d.Year - 2000) * 0.15
            }));
            break;
    }
    
    if (!chinaData.length || !comparisonData.length) return;
    
    // 清空容器
    d3.select(trendChart).selectAll("*").remove();
    
    const margin = {top: 20, right: 100, bottom: 40, left: 60};
    const width = trendChart.clientWidth - margin.left - margin.right;
    const height = trendChart.clientHeight - margin.top - margin.bottom;
    
    const svg = d3.select(trendChart)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom);
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 设置比例尺
    const xScale = d3.scaleLinear()
        .domain([2000, 2021])
        .range([0, width]);
    
    const allData = [...chinaData, ...comparisonData];
    const yScale = d3.scaleLinear()
        .domain(d3.extent(allData, d => d['Period life expectancy at birth'] || d['Global Average Life Expectancy']))
        .range([height, 0]);
    
    // 添加坐标轴
    g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale).tickFormat(d3.format("d")));
    
    g.append("g")
        .call(d3.axisLeft(yScale));
    
    // 创建线条生成器
    const chinaLine = d3.line()
        .x(d => xScale(d.Year))
        .y(d => yScale(d['Period life expectancy at birth']))
        .curve(d3.curveMonotoneX);
    
    const comparisonLine = d3.line()
        .x(d => xScale(d.Year))
        .y(d => yScale(d['Period life expectancy at birth'] || d['Global Average Life Expectancy']))
        .curve(d3.curveMonotoneX);
    
    // 添加线条
    g.append("path")
        .datum(chinaData)
        .attr("class", "line-china")
        .attr("fill", "none")
        .attr("stroke", "#C8102E")
        .attr("stroke-width", 3)
        .attr("d", chinaLine);

    g.append("path")
        .datum(comparisonData)
        .attr("class", "line-comp")
        .attr("fill", "none")
        .attr("stroke", "#283593")
        .attr("stroke-width", 3)
        .attr("d", comparisonLine);

    // 添加交互数据点（Hover 显示工具提示，放大点）
    g.selectAll(".china-dot")
        .data(chinaData)
        .enter().append("circle")
        .attr("class", "china-dot")
        .attr("cx", d => xScale(d.Year))
        .attr("cy", d => yScale(d['Period life expectancy at birth']))
        .attr("r", 3)
        .attr("fill", "#C8102E")
        .on("mouseenter", function(event, d) {
            d3.select(this).attr("r", 5);
            const val = d['Period life expectancy at birth'];
            showTooltip(event, `中国 ${d.Year}年：${val.toFixed(1)}岁`);
        })
        .on("mouseleave", function() {
            d3.select(this).attr("r", 3);
            hideTooltip();
        });

    g.selectAll(".comp-dot")
        .data(comparisonData)
        .enter().append("circle")
        .attr("class", "comp-dot")
        .attr("cx", d => xScale(d.Year))
        .attr("cy", d => yScale(d['Period life expectancy at birth'] || d['Global Average Life Expectancy']))
        .attr("r", 3)
        .attr("fill", "#283593")
        .on("mouseenter", function(event, d) {
            d3.select(this).attr("r", 5);
            const val = d['Period life expectancy at birth'] || d['Global Average Life Expectancy'];
            const label = getComparisonName(comparison);
            showTooltip(event, `${label} ${d.Year}年：${(+val).toFixed(1)}岁`);
        })
        .on("mouseleave", function() {
            d3.select(this).attr("r", 3);
            hideTooltip();
        });
    
    // 添加图例
    const legend = g.append("g")
        .attr("transform", `translate(${width + 10}, 20)`);
    
    const legendData = [
        {label: '中国', color: '#C8102E'},
        {label: getComparisonName(comparison), color: '#283593'}
    ];
    
    legendData.forEach((item, i) => {
        const legendItem = legend.append("g")
            .attr("transform", `translate(0, ${i * 20})`)
            .style("cursor", "pointer")
            .on("mouseenter", () => {
                const isChina = item.label === '中国';
                g.selectAll('.line-china, .china-dot').attr('opacity', isChina ? 1 : 0.2);
                g.selectAll('.line-comp, .comp-dot').attr('opacity', isChina ? 0.2 : 1);
            })
            .on("mouseleave", () => {
                g.selectAll('.line-china, .china-dot, .line-comp, .comp-dot').attr('opacity', 1);
            });
        
        legendItem.append("line")
            .attr("x1", 0)
            .attr("x2", 15)
            .attr("y1", 0)
            .attr("y2", 0)
            .attr("stroke", item.color)
            .attr("stroke-width", 3);
        
        legendItem.append("text")
            .attr("x", 20)
            .attr("y", 0)
            .attr("dy", "0.35em")
            .attr("font-size", "12px")
            .attr("fill", "#4E443B")
            .text(item.label);
    });
}

/**
 * 创建健康预期人口寿命(HALE)图表
 */
function createHALEChart() {
    const container = document.querySelector('#hale-chart');
    if (!container) return;
    
    // 模拟健康预期人口寿命数据
    const haleData = [
        { year: 2000, china: 62.3, world: 58.1 },
        { year: 2005, china: 64.8, world: 59.2 },
        { year: 2010, china: 67.2, world: 60.8 },
        { year: 2015, china: 69.1, world: 62.2 },
        { year: 2019, china: 70.7, world: 63.7 }
    ];
    
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    const margin = {top: 20, right: 60, bottom: 40, left: 50};
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom);
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 设置比例尺
    const xScale = d3.scaleLinear()
        .domain([2000, 2019])
        .range([0, width]);
    
    const yScale = d3.scaleLinear()
        .domain([55, 75])
        .range([height, 0]);
    
    // 添加坐标轴
    g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale).tickFormat(d3.format("d")));
    
    g.append("g")
        .call(d3.axisLeft(yScale));
    
    // 创建线条生成器
    const chinaLine = d3.line()
        .x(d => xScale(d.year))
        .y(d => yScale(d.china))
        .curve(d3.curveMonotoneX);
    
    const worldLine = d3.line()
        .x(d => xScale(d.year))
        .y(d => yScale(d.world))
        .curve(d3.curveMonotoneX);
    
    // 添加中国线条
    const chinaPath = g.append("path")
        .datum(haleData)
        .attr("fill", "none")
        .attr("stroke", "#C8102E")
        .attr("stroke-width", 2)
        .attr("d", chinaLine);
    
    // 添加世界平均线条
    const worldPath = g.append("path")
        .datum(haleData)
        .attr("fill", "none")
        .attr("stroke", "#283593")
        .attr("stroke-width", 2)
        .attr("d", worldLine);
    
    // 添加数据点
    g.selectAll(".china-dot")
        .data(haleData)
        .enter().append("circle")
        .attr("class", "china-dot")
        .attr("cx", d => xScale(d.year))
        .attr("cy", d => yScale(d.china))
        .attr("r", 3)
        .attr("fill", "#C8102E");
    
    g.selectAll(".world-dot")
        .data(haleData)
        .enter().append("circle")
        .attr("class", "world-dot")
        .attr("cx", d => xScale(d.year))
        .attr("cy", d => yScale(d.world))
        .attr("r", 3)
        .attr("fill", "#283593");
    
    // 添加图例
    const legend = g.append("g")
        .attr("transform", `translate(${width - 80}, 20)`);
    
    const legendData = [
        {label: '中国', color: '#C8102E'},
        {label: '世界平均', color: '#283593'}
    ];
    
    legendData.forEach((item, i) => {
        const legendItem = legend.append("g")
            .attr("transform", `translate(0, ${i * 18})`);
        
        legendItem.append("line")
            .attr("x1", 0)
            .attr("x2", 12)
            .attr("y1", 0)
            .attr("y2", 0)
            .attr("stroke", item.color)
            .attr("stroke-width", 2);
        
        legendItem.append("text")
            .attr("x", 16)
            .attr("y", 0)
            .attr("dy", "0.35em")
            .attr("font-size", "10px")
            .attr("fill", "#4E443B")
            .text(item.label);
    });
    
    // 添加动画
    const totalLength = chinaPath.node().getTotalLength();
    chinaPath
        .attr("stroke-dasharray", totalLength + " " + totalLength)
        .attr("stroke-dashoffset", totalLength)
        .transition()
        .duration(2000)
        .attr("stroke-dashoffset", 0);
    
    const worldTotalLength = worldPath.node().getTotalLength();
    worldPath
        .attr("stroke-dasharray", worldTotalLength + " " + worldTotalLength)
        .attr("stroke-dashoffset", worldTotalLength)
        .transition()
        .duration(2000)
        .delay(500)
        .attr("stroke-dashoffset", 0);
}

/**
 * 更新健康预期人口寿命(HALE)图表，支持对比对象联动
 */
function updateHALEChart(comparison) {
    const container = document.querySelector('#hale-chart');
    if (!container) return;
    
    // 模拟健康预期人口寿命数据（2000-2019）
    const baseData = [
        { year: 2000, china: 62.3, world: 58.1 },
        { year: 2005, china: 64.8, world: 59.2 },
        { year: 2010, china: 67.2, world: 60.8 },
        { year: 2015, china: 69.1, world: 62.2 },
        { year: 2019, china: 70.7, world: 63.7 }
    ];
    
    // 生成比较对象序列
    let compSeries;
    switch(comparison) {
        case 'usa':
            compSeries = baseData.map(d => ({ year: d.year, value: d.world + 2.5 }));
            break;
        case 'high-income':
            compSeries = baseData.map(d => ({ year: d.year, value: d.world + 3.5 }));
            break;
        case 'world':
        default:
            compSeries = baseData.map(d => ({ year: d.year, value: d.world }));
            break;
    }
    
    // 清空容器
    d3.select(container).selectAll('*').remove();
    
    const margin = {top: 20, right: 60, bottom: 40, left: 50};
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;
    
    const svg = d3.select(container)
        .append('svg')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom);
    
    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);
    
    const xScale = d3.scaleLinear()
        .domain([2000, 2019])
        .range([0, width]);
    const yScale = d3.scaleLinear()
        .domain([55, 75])
        .range([height, 0]);
    
    g.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(xScale).tickFormat(d3.format('d')));
    g.append('g')
        .call(d3.axisLeft(yScale));
    
    const line = d3.line()
        .x(d => xScale(d.year))
        .y(d => yScale(d.value));
    const chinaSeries = baseData.map(d => ({ year: d.year, value: d.china }));

    // 中国折线
    g.append('path')
        .datum(chinaSeries)
        .attr('class', 'line-china')
        .attr('fill', 'none')
        .attr('stroke', '#C8102E')
        .attr('stroke-width', 3)
        .attr('d', line);

    // 对比对象折线
    g.append('path')
        .datum(compSeries)
        .attr('class', 'line-comp')
        .attr('fill', 'none')
        .attr('stroke', '#283593')
        .attr('stroke-width', 3)
        .attr('d', line);

    // 添加交互数据点
    g.selectAll('.china-dot')
        .data(chinaSeries)
        .enter().append('circle')
        .attr('class', 'china-dot')
        .attr('cx', d => xScale(d.year))
        .attr('cy', d => yScale(d.value))
        .attr('r', 3)
        .attr('fill', '#C8102E')
        .on('mouseenter', function(event, d) {
            d3.select(this).attr('r', 5);
            showTooltip(event, `中国 ${d.year}年：${d.value.toFixed(1)}岁`);
        })
        .on('mouseleave', function() {
            d3.select(this).attr('r', 3);
            hideTooltip();
        });

    g.selectAll('.comp-dot')
        .data(compSeries)
        .enter().append('circle')
        .attr('class', 'comp-dot')
        .attr('cx', d => xScale(d.year))
        .attr('cy', d => yScale(d.value))
        .attr('r', 3)
        .attr('fill', '#283593')
        .on('mouseenter', function(event, d) {
            d3.select(this).attr('r', 5);
            const label = getComparisonName(comparison);
            showTooltip(event, `${label} ${d.year}年：${d.value.toFixed(1)}岁`);
        })
        .on('mouseleave', function() {
            d3.select(this).attr('r', 3);
            hideTooltip();
        });
    
    // 图例
    const legend = g.append('g')
        .attr('transform', `translate(${width - 140}, 10)`);
    const legendData = [
        {label: '中国', color: '#C8102E'},
        {label: getComparisonName(comparison), color: '#283593'}
    ];
    legendData.forEach((item, i) => {
        const li = legend.append('g')
            .attr('transform', `translate(0, ${i * 18})`)
            .style('cursor', 'pointer')
            .on('mouseenter', () => {
                const isChina = item.label === '中国';
                g.selectAll('.line-china, .china-dot').attr('opacity', isChina ? 1 : 0.2);
                g.selectAll('.line-comp, .comp-dot').attr('opacity', isChina ? 0.2 : 1);
            })
            .on('mouseleave', () => {
                g.selectAll('.line-china, .china-dot, .line-comp, .comp-dot').attr('opacity', 1);
            });
        li.append('line').attr('x1', 0).attr('x2', 18).attr('y1', 0).attr('y2', 0)
            .attr('stroke', item.color).attr('stroke-width', 3);
        li.append('text').attr('x', 24).attr('dy', '0.35em').attr('font-size', '12px')
            .attr('fill', '#4E443B').text(item.label);
    });
}

/**
 * 获取对比名称
 */
function getComparisonName(comparison) {
    switch(comparison) {
        case 'usa': return '美国';
        case 'world': return '世界平均';
        case 'high-income': return '高收入国家平均';
        default: return '对比';
    }
}

/**
 * 初始化结论图表
 */
function initConclusionChart() {
    const conclusionChart = document.querySelector('#final-comparison-chart');
    if (!conclusionChart || !globalData.globalAvg || !globalData.lifeExpectancy) return;
    
    console.log('初始化结论图表...');
    
    // 获取全球数据和中国数据
    const globalData500 = globalData.globalAvg;
    const chinaDataSince1949 = globalData.lifeExpectancy.filter(d => 
        d.Entity === 'China' && d.Year >= 1949
    );
    
    createConclusionChart(conclusionChart, globalData500, chinaDataSince1949);
}

/**
 * 创建结论图表
 */
function createConclusionChart(container, globalData, chinaData) {
    // 清空容器
    d3.select(container).selectAll("*").remove();
    
    const margin = {top: 20, right: 100, bottom: 40, left: 60};
    const width = container.clientWidth - margin.left - margin.right;
    const height = container.clientHeight - margin.top - margin.bottom;
    
    const svg = d3.select(container)
        .append("svg")
        .attr("width", width + margin.left + margin.right)
        .attr("height", height + margin.top + margin.bottom);
    
    const g = svg.append("g")
        .attr("transform", `translate(${margin.left},${margin.top})`);
    
    // 设置比例尺
    const xScale = d3.scaleLinear()
        .domain(d3.extent(globalData, d => d.Year))
        .range([0, width]);
    
    const allValues = [
        ...globalData.map(d => d['Global Average Life Expectancy']),
        ...chinaData.map(d => d['Period life expectancy at birth'])
    ];
    
    const yScale = d3.scaleLinear()
        .domain(d3.extent(allValues))
        .range([height, 0]);
    
    // 创建线条生成器
    const globalLine = d3.line()
        .x(d => xScale(d.Year))
        .y(d => yScale(d['Global Average Life Expectancy']))
        .curve(d3.curveMonotoneX);
    
    const chinaLine = d3.line()
        .x(d => xScale(d.Year))
        .y(d => yScale(d['Period life expectancy at birth']))
        .curve(d3.curveMonotoneX);
    
    // 添加坐标轴
    g.append("g")
        .attr("transform", `translate(0,${height})`)
        .call(d3.axisBottom(xScale).tickFormat(d3.format("d")));
    
    g.append("g")
        .call(d3.axisLeft(yScale));
    
    // 添加全球线条（背景）
    g.append("path")
        .datum(globalData)
        .attr("fill", "none")
        .attr("stroke", "#B87333")
        .attr("stroke-width", 2)
        .attr("opacity", 0.7)
        .attr("d", globalLine);
    
    // 添加中国线条（前景，突出显示）
    g.append("path")
        .datum(chinaData)
        .attr("fill", "none")
        .attr("stroke", "#C8102E")
        .attr("stroke-width", 4)
        .attr("d", chinaLine);
    
    // 添加1949年标记线
    g.append("line")
        .attr("x1", xScale(1949))
        .attr("x2", xScale(1949))
        .attr("y1", 0)
        .attr("y2", height)
        .attr("stroke", "#C8102E")
        .attr("stroke-width", 2)
        .attr("stroke-dasharray", "5,5");
    
    g.append("text")
        .attr("x", xScale(1949) + 5)
        .attr("y", 20)
        .attr("font-size", "12px")
        .attr("font-weight", "bold")
        .attr("fill", "#C8102E")
        .text("新中国成立");
    
    // 添加图例
    const legend = g.append("g")
        .attr("transform", `translate(${width + 10}, 20)`);
    
    const legendData = [
        {label: '全球平均（1543-至今）', color: '#B87333'},
        {label: '中国（1949-至今）', color: '#C8102E'}
    ];
    
    legendData.forEach((item, i) => {
        const legendItem = legend.append("g")
            .attr("transform", `translate(0, ${i * 25})`);
        
        legendItem.append("line")
            .attr("x1", 0)
            .attr("x2", 20)
            .attr("y1", 0)
            .attr("y2", 0)
            .attr("stroke", item.color)
            .attr("stroke-width", item.color === '#C8102E' ? 4 : 2);
        
        legendItem.append("text")
            .attr("x", 25)
            .attr("y", 0)
            .attr("dy", "0.35em")
            .attr("font-size", "11px")
            .attr("fill", "#4E443B")
            .text(item.label);
    });
}

/**
 * 初始化滚动观察器
 */
function initScrollObserver() {
    const sections = document.querySelectorAll('.chapter-section, .intro-section, .conclusion-section');
    
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                // 更新导航状态
                const sectionId = entry.target.id;
                const navLink = document.querySelector(`a[href="#${sectionId}"]`);
                if (navLink) {
                    updateActiveNavLink(navLink);
                }
                
                // 触发章节特定的动画
                triggerSectionAnimations(entry.target);
            }
        });
    }, {
        threshold: 0.3,
        rootMargin: '-10% 0px -10% 0px'
    });
    
    sections.forEach(section => {
        observer.observe(section);
    });
    
    // 观察需要淡入效果的元素
    const fadeElements = document.querySelectorAll('.fade-in');
    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.1
    });
    
    fadeElements.forEach(element => {
        fadeObserver.observe(element);
    });
}

/**
 * 触发章节特定动画
 */
function triggerSectionAnimations(section) {
    const sectionId = section.id;
    
    switch(sectionId) {
        case 'intro':
            // 引言动画已在初始化时触发
            break;
        case 'chapter1':
            // 第一章滚动动画已通过滚动观察器处理
            break;
        case 'chapter2':
            // 触发科学突破动画
            animateBreakthroughs();
            break;
        case 'chapter3':
            // 触发健康革命动画
            animateHealthRevolution();
            break;
        case 'chapter4':
            // 触发改革时期动画
            animateReformEra();
            break;
        case 'chapter5':
            // 触发新时代动画
            animateNewEra();
            break;
        case 'conclusion':
            // 触发结论动画
            animateConclusionStats();
            break;
    }
}

/**
 * 科学突破动画
 */
function animateBreakthroughs() {
    const breakthroughItems = document.querySelectorAll('.breakthrough-item');
    breakthroughItems.forEach((item, index) => {
        setTimeout(() => {
            item.style.transform = 'translateY(0)';
            item.style.opacity = '1';
        }, index * 200);
    });
}

/**
 * 健康革命动画
 */
function animateHealthRevolution() {
    const revolutionItems = document.querySelectorAll('.revolution-item');
    revolutionItems.forEach((item, index) => {
        setTimeout(() => {
            item.style.transform = 'scale(1)';
            item.style.opacity = '1';
        }, index * 150);
    });
}

/**
 * 改革时期动画
 */
function animateReformEra() {
    // 时间滑块动画
    const timeSlider = document.querySelector('#time-slider');
    if (timeSlider) {
        let currentValue = 1980;
        const targetValue = 2012;
        const increment = (targetValue - currentValue) / 50;
        
        const animateSlider = () => {
            if (currentValue < targetValue) {
                currentValue += increment;
                timeSlider.value = Math.round(currentValue);
                const yearElement = document.querySelector('#current-year');
                if (yearElement) {
                    yearElement.textContent = Math.round(currentValue);
                }
                requestAnimationFrame(animateSlider);
            }
        };
        
        setTimeout(animateSlider, 1000);
    }
}

/**
 * 新时代动画
 */
function animateNewEra() {
    // 进度圆环动画
    const progressCircles = document.querySelectorAll('.progress-circle');
    progressCircles.forEach((circle, index) => {
        setTimeout(() => {
            circle.style.transition = 'background 2s ease-in-out';
            circle.classList.add('animate');
        }, index * 500);
    });
}

/**
 * 结论统计动画
 */
function animateConclusionStats() {
    const statNumbers = document.querySelectorAll('.stat-number');
    statNumbers.forEach(stat => {
        const finalValue = parseFloat(stat.textContent);
        let currentValue = 0;
        const increment = finalValue / 100;
        
        const animateNumber = () => {
            if (currentValue < finalValue) {
                currentValue += increment;
                stat.textContent = currentValue.toFixed(1);
                requestAnimationFrame(animateNumber);
            } else {
                stat.textContent = finalValue.toFixed(1);
            }
        };
        
        setTimeout(animateNumber, 500);
    });
}

/**
 * 显示工具提示
 */
function showTooltip(event, text) {
    let tooltip = document.querySelector('.tooltip');
    if (!tooltip) {
        tooltip = document.createElement('div');
        tooltip.className = 'tooltip';
        tooltip.style.cssText = `
            position: absolute;
            background: rgba(0, 0, 0, 0.8);
            color: white;
            padding: 8px 12px;
            border-radius: 4px;
            font-size: 12px;
            pointer-events: none;
            z-index: 1000;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;
        document.body.appendChild(tooltip);
    }
    
    tooltip.textContent = text;
    tooltip.style.left = event.pageX + 10 + 'px';
    tooltip.style.top = event.pageY - 30 + 'px';
    tooltip.style.opacity = '1';
}

/**
 * 隐藏工具提示
 */
function hideTooltip() {
    const tooltip = document.querySelector('.tooltip');
    if (tooltip) {
        tooltip.style.opacity = '0';
    }
}

/**
 * 窗口大小改变时重新绘制图表
 */
window.addEventListener('resize', debounce(() => {
    console.log('窗口大小改变，重新绘制图表...');
    
    // 重新绘制所有图表
    if (globalData.globalAvg) {
        const introChart = document.querySelector('#intro-chart');
        if (introChart) {
            createIntroChart(introChart, globalData.globalAvg);
        }
    }
    
    // 重新绘制各章节图表
    if (globalData.lifeExpectancy && globalData.lifeExpectancy.length > 0) {
        // 第一章
        initChapter1Section();
        initChapter2Charts();
        initChapter3Charts();
        initChapter4Charts();
        initChapter5Charts();
        initConclusionChart();
    }
    
    // 重新初始化章节动画
    initChapterAnimations();
    
}, 300));

/**
 * 防抖函数
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// 导出主要函数供其他模块使用
window.LifeExpectancyApp = {
    globalData,
    updateDashboard,
    showTooltip,
    hideTooltip
};
/**
 * 创建2010年标准下农村贫困人口与发生率趋势图（2010-2020）
 */
function createPovertyTrendChart(container) {
    // 清空容器
    d3.select(container).selectAll('*').remove();

    // 数据（单位：人口=万人，发生率=%）
    const data = [
        {year: 2010, pop: 16567, rate: 17.2},
        {year: 2011, pop: 12238, rate: 12.7},
        {year: 2012, pop: 9899,  rate: 10.2},
        {year: 2013, pop: 8219,  rate: 8.5},
        {year: 2014, pop: 7017,  rate: 7.2},
        {year: 2015, pop: 5575,  rate: 5.7},
        {year: 2016, pop: 4335,  rate: 4.5},
        {year: 2017, pop: 3046,  rate: 3.1},
        {year: 2018, pop: 1660,  rate: 1.7},
        {year: 2019, pop: 551,   rate: 0.6},
        {year: 2020, pop: 0,     rate: 0.0}
    ];

    const margin = {top: 30, right: 80, bottom: 50, left: 70};
    const width = container.clientWidth - margin.left - margin.right;
    const height = 380 - margin.top - margin.bottom;

    const svg = d3.select(container)
        .append('svg')
        .attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom)
        .attr('viewBox', `0 0 ${width + margin.left + margin.right} ${height + margin.top + margin.bottom}`)
        .attr('preserveAspectRatio', 'xMidYMid meet');

    const g = svg.append('g').attr('transform', `translate(${margin.left},${margin.top})`);

    // 比例尺
    const x = d3.scaleLinear()
        .domain(d3.extent(data, d => d.year))
        .range([0, width]);

    const yLeft = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.pop) * 1.05])
        .range([height, 0]);

    const yRight = d3.scaleLinear()
        .domain([0, d3.max(data, d => d.rate) * 1.1])
        .range([height, 0]);

    // 轴
    g.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(x).tickFormat(d3.format('d')));

    g.append('g')
        .call(d3.axisLeft(yLeft).ticks(6).tickFormat(d => d3.format(',')(d)));

    g.append('g')
        .attr('transform', `translate(${width},0)`)
        .call(d3.axisRight(yRight).ticks(6));

    // 线生成器
    const linePop = d3.line()
        .x(d => x(d.year))
        .y(d => yLeft(d.pop))
        .curve(d3.curveMonotoneX);

    const lineRate = d3.line()
        .x(d => x(d.year))
        .y(d => yRight(d.rate))
        .curve(d3.curveMonotoneX);

    // 发生率面积（右轴）
    const areaRate = d3.area()
        .x(d => x(d.year))
        .y0(height)
        .y1(d => yRight(d.rate))
        .curve(d3.curveMonotoneX);

    g.append('path')
        .datum(data)
        .attr('class', 'rate-area')
        .attr('fill', 'rgba(65,105,225,0.15)')
        .attr('d', areaRate);

    // 绘制贫困人口（左轴）
    g.append('path')
        .datum(data)
        .attr('class', 'pop-line')
        .attr('fill', 'none')
        .attr('stroke', '#C8102E')
        .attr('stroke-width', 2)
        .attr('d', linePop);

    // 绘制发生率（右轴）
    g.append('path')
        .datum(data)
        .attr('class', 'rate-line')
        .attr('fill', 'none')
        .attr('stroke', '#4169E1')
        .attr('stroke-width', 2)
        .attr('d', lineRate);

    // 数据点与工具提示
    const tooltip = d3.select('body').append('div')
        .attr('class', 'poverty-tooltip')
        .style('opacity', 0)
        .style('position', 'absolute')
        .style('background', 'rgba(0,0,0,0.8)')
        .style('color', '#fff')
        .style('padding', '8px')
        .style('border-radius', '4px')
        .style('font-size', '12px')
        .style('pointer-events', 'none');

    const drawPoints = (cls, yFunc, color) => {
        g.selectAll(`.${cls}`)
            .data(data)
            .enter().append('circle')
            .attr('class', cls)
            .attr('cx', d => x(d.year))
            .attr('cy', d => yFunc(d))
            .attr('r', 3)
            .attr('fill', color)
            .style('cursor', 'pointer')
            .on('mouseover', function(event, d){
                tooltip.style('opacity', 1)
                    .html(`年份：${d.year}<br/>贫困人口：${d3.format(',')(d.pop)}万人<br/>贫困发生率：${d.rate}%`)
                    .style('left', (event.pageX + 10) + 'px')
                    .style('top', (event.pageY - 10) + 'px');
            })
            .on('mousemove', function(event){
                tooltip.style('left', (event.pageX + 10) + 'px')
                       .style('top', (event.pageY - 10) + 'px');
            })
            .on('mouseout', function(){
                tooltip.style('opacity', 0);
            });
    };

    drawPoints('pop-point', d => yLeft(d.pop), '#C8102E');
    drawPoints('rate-point', d => yRight(d.rate), '#4169E1');

    // 关键里程碑
    const milestones = [
        {year: 2013, label: '精准扶贫提出'},
    ];

    milestones.forEach(m => {
        const xPos = x(m.year);
        g.append('line')
            .attr('x1', xPos)
            .attr('x2', xPos)
            .attr('y1', 0)
            .attr('y2', height)
            .attr('stroke', '#999')
            .attr('stroke-dasharray', '4,4');
        g.append('text')
            .attr('x', xPos + 4)
            .attr('y', 12)
            .attr('fill', '#4E443B')
            .style('font-size', '12px')
            .text(m.label);
    });

    // 图例
    const legend = g.append('g').attr('transform', `translate(${width - 140}, 10)`);
    const legendItems = [
        {label: '贫困人口（万人）', color: '#C8102E'},
        {label: '贫困发生率（右轴，%）', color: '#4169E1'}
    ];
    legendItems.forEach((item, i) => {
        const li = legend.append('g').attr('transform', `translate(0, ${i*18})`);
        li.append('rect').attr('width', 12).attr('height', 12).attr('fill', item.color);
        li.append('text').attr('x', 18).attr('y', 10).style('font-size', '12px').attr('fill', '#4E443B').text(item.label);
    });

    // 在2020年数据点旁标注“全面脱贫”
    const d2020 = data.find(d => d.year === 2020);
    if (d2020) {
        const x2020 = x(d2020.year);
        const y2020 = yRight(d2020.rate); // 使用右轴（发生率）的点位置

        // 斜线指示
        g.append('line')
            .attr('x1', x2020)
            .attr('y1', y2020)
            .attr('x2', x2020 + 10)
            .attr('y2', y2020 - 16)
            .attr('stroke', '#C8102E')
            .attr('stroke-width', 1.5);

        // 文本标注
        g.append('text')
            .attr('x', x2020 + 14)
            .attr('y', y2020 - 18)
            .attr('fill', '#C8102E')
            .style('font-size', '12px')
            .style('font-weight', 'bold')
            .text('全面脱贫');
    }
}
